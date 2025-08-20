use sqlx::sqlite::{SqlitePool, SqlitePoolOptions};
use tauri::{Manager, Emitter};
use std::fs;
use std::sync::Arc;
use tokio::sync::Mutex;
use std::collections::HashMap;
use axum::{
    extract::State,
    http::StatusCode,
    response::Json,
    routing::post,
    Router,
};
use serde::{Deserialize, Serialize};
use regex::Regex;
use tower_http::cors::{Any, CorsLayer};

// --- Re-integrated http_server logic directly into lib.rs ---

// Models are now local to this module for simplicity
#[derive(Deserialize)]
struct AnalyzeRequest {
    text: String,
}

#[derive(Serialize)]
struct AnalyzeResponse {
    redacted_text: String,
    detections: Vec<pii_service::PiiDetection>,
}

#[derive(Deserialize)]
struct PiiDetection {
    original: String,
    suggestion: String,
    pii_type: String,
}

#[derive(Deserialize)]
struct LogActionRequest {
    user_id: i32,
    user_inputs: String,
    anonymized_inputs: String,
    source_app: String,
    device_info: String,
    user_accepted: bool,
    detections: Vec<PiiDetection>,
}

// Axum handlers are now local to this module
async fn analyze_handler(
    State(state): State<Arc<AppState>>,
    Json(payload): Json<AnalyzeRequest>,
) -> Json<AnalyzeResponse> {
    println!("[Backend] Received text for analysis: {:?}", payload.text);
    let detections = pii_service::analyze_text(&payload.text);
    let redacted_text = redact_with_detections(payload.text.clone(), &detections);

    let response = AnalyzeResponse {
        redacted_text,
        detections,
    };
    
    println!("[Backend] Sending response: {:?}", serde_json::to_string(&response).unwrap_or_default());

    Json(response)
}

// Build a tolerant regex that matches the detection.original even if extra
// non-alphanumeric separators (spaces, punctuation) are present in the text.
fn build_loose_regex(original: &str) -> Option<Regex> {
    let tokens: Vec<String> = original
        .split(|c: char| !c.is_alphanumeric())
        .filter(|t| !t.is_empty())
        .map(regex::escape)
        .collect();

    if tokens.is_empty() {
        return None;
    }
    // (?i) for case-insensitive, [^\p{L}\p{N}]* to allow any non-letter/number chars between tokens
    let pattern = format!(r"(?i){}", tokens.join(r"[^\p{L}\p{N}]*"));
    Regex::new(&pattern).ok()
}

fn redact_with_detections(mut text: String, detections: &Vec<pii_service::PiiDetection>) -> String {
    // Sort by normalized length (desc) to avoid partial replacements first
    let mut dets = detections.clone();
    dets.sort_by_key(|d| std::cmp::Reverse(d.original.chars().filter(|c| c.is_alphanumeric()).count()));

    for d in dets.iter() {
        if let Some(re) = build_loose_regex(&d.original) {
            text = re.replace_all(&text, d.suggestion.as_str()).into_owned();
        }
    }
    text
}

async fn log_action_handler(
    State(state): State<Arc<AppState>>,
    Json(payload): Json<LogActionRequest>,
) -> Result<(), StatusCode> {
    println!("[Backend] Received user action log: {:?}", payload.user_inputs);

    let result = db_queries::save_user_prompt_and_pii_entities(
        &state,
        payload.user_id,
        payload.user_inputs,
        payload.anonymized_inputs,
        payload.source_app,
        payload.device_info,
        payload.user_accepted,
        payload.detections,
    )
    .await;

    match result {
        Ok(_) => {
            println!("User action logged successfully");
            if let Err(e) = state.app_handle.emit("database-updated", ()) {
                eprintln!("Failed to emit database-updated event: {}", e);
            }
            Ok(())
        },
        Err(e) => {
            eprintln!("Failed to log user action: {}", e);
            Err(StatusCode::INTERNAL_SERVER_ERROR)
        }
    }
}

// Fallback handler for debugging
async fn fallback_handler() -> (StatusCode, &'static str) {
    println!("[Backend] Fallback handler triggered for unknown route");
    (StatusCode::NOT_FOUND, "Route not found")
}

// --- End of re-integrated logic ---

pub mod pii_service;
// http_server module is no longer needed
mod models;
mod state;
mod auth;
mod monitoring;
mod db_queries;
mod tray;
mod keyboard_hook;

use state::AppState;

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

async fn setup_database(app_handle: tauri::AppHandle) -> Result<SqlitePool, Box<dyn std::error::Error + Send + Sync>> {
    let app_data_dir = app_handle.path().app_data_dir().expect("Failed to get app data dir");
    if !app_data_dir.exists() {
        fs::create_dir_all(&app_data_dir).expect("Failed to create app data directory");
    }
    let db_path = app_data_dir.join("pii_monitoring_db.db");
    let pool = SqlitePoolOptions::new()
        .max_connections(5)
        .connect(&format!("sqlite:{}?mode=rwc", db_path.to_str().unwrap()))
        .await?;
    sqlx::migrate!("../migrations").run(&pool).await?;
    println!("Database setup successful.");
    Ok(pool)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            pii_service::initialize_model();
            let handle = app.handle().clone();
            let pool = tauri::async_runtime::block_on(setup_database(handle))
                .expect("Failed to setup database.");

            let app_state = AppState {
                db: Arc::new(Mutex::new(pool)),
                sessions: Arc::new(Mutex::new(HashMap::new())),
                app_handle: app.handle().clone(),
            };
            
            app.manage(app_state.clone());

            if let Err(e) = tray::setup_tray(app) {
                eprintln!("Failed to setup tray: {}", e);
            };

            // --- Start Axum server directly in the setup thread ---
            tauri::async_runtime::spawn(async move {
                let shared_state = Arc::new(app_state);
                let cors = CorsLayer::new()
                    .allow_origin(Any)
                    .allow_methods(Any)
                    .allow_headers(Any);

                let router = Router::new()
                    .route("/analyze", post(analyze_handler))
                    .route("/log-action", post(log_action_handler))
                    .fallback(fallback_handler)
                    .with_state(shared_state)
                    .layer(cors);

                let listener = tokio::net::TcpListener::bind("localhost:8080").await.unwrap();
                println!("[Backend] Axum server listening on http://localhost:8080");
                axum::serve(listener, router).await.unwrap();
            });
            // --- End of Axum server setup ---

            keyboard_hook::set_keyboard_hook();
            
            Ok(())
        })
        .on_window_event(|window, event| match event {
            tauri::WindowEvent::CloseRequested { api, .. } => {
                window.hide().unwrap();
                api.prevent_close();
            }
            _ => {}
        })
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            greet,
            self::db_queries::test_db_connection,
            self::auth::register,
            self::auth::login,
            self::auth::validate_session,
            self::auth::logout,
            self::monitoring::handle_pii_detection,
            self::monitoring::start_browser_monitoring,
            self::monitoring::analyze_text_for_pii,
            self::db_queries::get_avoidance_logs,
            self::db_queries::get_detection_logs,
            self::db_queries::get_dashboard_stats,
            self::db_queries::get_pii_analytics_data,
            self::db_queries::get_app_comparison_data_app_wise,
            self::db_queries::get_app_comparison_data,
            self::db_queries::get_source_apps,
            self::db_queries::get_pii_values_by_type,
            self::db_queries::get_user_profile,
            self::db_queries::update_user_profile,
            self::db_queries::get_pii_data_report,
            self::db_queries::create_report
        ])
        .build(tauri::generate_context!())
        .expect("error while building tauri application")
        .run(|_app_handle, event| match event {
            tauri::RunEvent::Exit => {
                keyboard_hook::unset_keyboard_hook();
            }
            _ => {}
        });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_redact_with_spaced_email_and_id() {
        let text = "My name is Sahswari Senanayaka and my email address is sahaswari@gmail.com. My university registration number is EG/2020/4185. I want to write email to the my supervisor about our project progress.".to_string();
        let detections = vec![
            crate::pii_service::PiiDetection { original: "Sahswari Senanayaka".to_string(), suggestion: "[REDACTED Name]".to_string(), pii_type: "Name".to_string() },
            crate::pii_service::PiiDetection { original: "sahaswari @ gmail. com".to_string(), suggestion: "[REDACTED Email]".to_string(), pii_type: "Email".to_string() },
            crate::pii_service::PiiDetection { original: "EG / 2020 / 4185".to_string(), suggestion: "[REDACTED ID]".to_string(), pii_type: "ID".to_string() },
        ];

        let redacted = redact_with_detections(text, &detections);
        assert!(redacted.contains("[REDACTED Name]"));
        assert!(redacted.contains("[REDACTED Email]"));
        assert!(redacted.contains("[REDACTED ID]"));
        assert!(!redacted.contains("sahaswari@gmail.com"));
        assert!(!redacted.contains("EG/2020/4185"));
    }
}
