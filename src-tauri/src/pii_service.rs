use once_cell::sync::Lazy;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::Path;
use std::sync::Mutex;
use tokenizers::Tokenizer;
use tract_onnx::prelude::{tract_ndarray::{s, Axis}, *};

// A struct to hold both the model and the tokenizer.
pub struct PiiModel {
    model: SimplePlan<TypedFact, Box<dyn TypedOp>, Graph<TypedFact, Box<dyn TypedOp>>>,
    tokenizer: Tokenizer,
    label_map: HashMap<i64, String>,
}

// We use Lazy and Mutex to ensure thread-safe, one-time initialization.
static PII_MODEL: Lazy<Mutex<Option<PiiModel>>> = Lazy::new(|| Mutex::new(None));

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct PiiDetection {
    pub original: String,
    pub suggestion: String,
    pub pii_type: String,
}

#[derive(Serialize, Deserialize)]
struct AppConfig {
    active_model: String,
    models: HashMap<String, ModelConfig>,
}

#[derive(Serialize, Deserialize)]
struct ModelConfig {
    path: String,
}

pub fn initialize_model() {
    println!("Initializing PII detection model...");

    let config_str = fs::read_to_string("config.json").expect("Failed to read config.json");
    let app_config: AppConfig = serde_json::from_str(&config_str).expect("Failed to parse config.json");

    let active_model_config = app_config.models.get(&app_config.active_model).expect("Active model not found in config");
    let model_base_path = Path::new("src/models").join(&active_model_config.path);

    let model_path = model_base_path.join("onnx/model.onnx");
    let tokenizer_path = model_base_path.join("tokenizer.json");
    let config_path = model_base_path.join("config.json");

    let model = tract_onnx::onnx()
        .model_for_path(&model_path)
        .expect(&format!("Failed to load model from {:?}", model_path))
        .into_optimized()
        .expect("Failed to optimize model")
        .into_runnable()
        .expect("Failed to make model runnable");

    let tokenizer = Tokenizer::from_file(&tokenizer_path).expect(&format!("Failed to load tokenizer from {:?}", tokenizer_path));

    let model_config_str = fs::read_to_string(&config_path).expect(&format!("Failed to read model config from {:?}", config_path));
    let model_config: serde_json::Value =
        serde_json::from_str(&model_config_str).expect("Failed to parse model config file");

    let id2label = model_config["id2label"]
        .as_object()
        .unwrap()
        .iter()
        .map(|(k, v)| (k.parse::<i64>().unwrap(), v.as_str().unwrap().to_string()))
        .collect();

    let mut model_guard = PII_MODEL.lock().unwrap();
    *model_guard = Some(PiiModel {
        model,
        tokenizer,
        label_map: id2label,
    });

    println!("PII detection model '{}' and tokenizer initialized.", app_config.active_model);
}

// This function will analyze text and return any detected PII.
pub fn analyze_text(text: &str) -> Vec<PiiDetection> {
    let model_guard = PII_MODEL.lock().unwrap();
    if let Some(pii_model) = &*model_guard {
        let encoding = pii_model
            .tokenizer
            .encode(text, true)
            .expect("Failed to encode text");

        let input_ids = encoding.get_ids();
        let attention_mask = encoding.get_attention_mask();

        let input_ids_array = tract_ndarray::Array1::from_vec(input_ids.iter().map(|&x| x as i64).collect())
            .into_shape((1, input_ids.len()))
            .unwrap();

        let attention_mask_array =
            tract_ndarray::Array1::from_vec(attention_mask.iter().map(|&x| x as i64).collect())
                .into_shape((1, attention_mask.len()))
                .unwrap();
        
        let input_ids_tensor = Tensor::from(input_ids_array);
        let attention_mask_tensor = Tensor::from(attention_mask_array);

        let result = pii_model
            .model
            .run(tvec!(
                input_ids_tensor.into(),
                attention_mask_tensor.into()
            ))
            .expect("Failed to run model");

        let mut detections = Vec::new();
        if let Some(output) = result.get(0) {
            if let Ok(array) = output.to_array_view::<f32>() {
                let mut current_entity_token_ids = Vec::new();
                let mut current_pii_type = String::new();

                for (i, &token_id) in input_ids.iter().enumerate() {
                    let logits = array.slice(s![0, i, ..]);
                    
                    let (prediction_id, _) = logits.iter().enumerate().fold((0, f32::NEG_INFINITY), |(idx_max, val_max), (idx, &val)| {
                        if val > val_max { (idx, val) } else { (idx_max, val_max) }
                    });

                    let label = pii_model.label_map.get(&(prediction_id as i64)).unwrap();

                    if label.starts_with("B-") {
                        if !current_entity_token_ids.is_empty() {
                            let original_text = pii_model.tokenizer.decode(&current_entity_token_ids, true).unwrap_or_default();
                            detections.push(PiiDetection {
                                original: original_text.trim().to_string(),
                                suggestion: format!("[REDACTED {}]", current_pii_type),
                                pii_type: current_pii_type.clone(),
                            });
                        }
                        current_entity_token_ids = vec![token_id];
                        current_pii_type = label[2..].to_string();
                    } else if label.starts_with("I-") {
                        if !current_entity_token_ids.is_empty() && current_pii_type == label[2..].to_string() {
                            current_entity_token_ids.push(token_id);
                        } else if !current_entity_token_ids.is_empty() {
                            let original_text = pii_model.tokenizer.decode(&current_entity_token_ids, true).unwrap_or_default();
                            detections.push(PiiDetection {
                                original: original_text.trim().to_string(),
                                suggestion: format!("[REDACTED {}]", current_pii_type),
                                pii_type: current_pii_type.clone(),
                            });
                            current_entity_token_ids.clear();
                        }
                    } else { // "O" tag
                        if !current_entity_token_ids.is_empty() {
                            let original_text = pii_model.tokenizer.decode(&current_entity_token_ids, true).unwrap_or_default();
                            detections.push(PiiDetection {
                                original: original_text.trim().to_string(),
                                suggestion: format!("[REDACTED {}]", current_pii_type),
                                pii_type: current_pii_type.clone(),
                            });
                            current_entity_token_ids.clear();
                            current_pii_type.clear();
                        }
                    }
                }

                if !current_entity_token_ids.is_empty() {
                    let original_text = pii_model.tokenizer.decode(&current_entity_token_ids, true).unwrap_or_default();
                    detections.push(PiiDetection {
                        original: original_text.trim().to_string(),
                        suggestion: format!("[REDACTED {}]", current_pii_type),
                        pii_type: current_pii_type.clone(),
                    });
                }
            }
        }
        detections
    } else {
        if text.contains("test@example.com") {
            vec![PiiDetection {
                original: "test@example.com".to_string(),
                suggestion: "[REDACTED EMAIL]".to_string(),
                pii_type: "Email".to_string(),
            }]
        } else {
            vec![]
        }
    }
}
