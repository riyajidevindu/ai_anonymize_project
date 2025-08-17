use actix_web::{web, App, HttpResponse, HttpServer, Responder};
use serde::{Deserialize, Serialize};
use crate::pii_service;

#[derive(Deserialize)]
struct AnalyzeRequest {
    text: String,
}

#[derive(Serialize)]
struct AnalyzeResponse {
    redacted_text: String,
    detections: Vec<pii_service::PiiDetection>,
}

async fn analyze_handler(req: web::Json<AnalyzeRequest>) -> impl Responder {
    println!("[Backend] Received text for analysis: {:?}", req.text);
    let detections = pii_service::analyze_text(&req.text);
    let mut redacted_text = req.text.clone();

    for detection in &detections {
        redacted_text = redacted_text.replace(&detection.original, &detection.suggestion);
    }

    let response = AnalyzeResponse {
        redacted_text,
        detections,
    };
    
    println!("[Backend] Sending response: {:?}", serde_json::to_string(&response).unwrap_or_default());

    HttpResponse::Ok().json(response)
}

async fn pii_detection_handler(
    detection: web::Json<pii_service::PiiDetection>,
) -> impl Responder {
    println!("Received PII detection from browser extension: {:?}", detection);
    // Here you would typically forward this to the main Tauri app
    // or handle it directly (e.g., save to DB).
    HttpResponse::Ok().body("PII detection received")
}

pub async fn run_http_server() -> std::io::Result<()> {
    println!("Starting HTTP server at http://127.0.0.1:8080");

    HttpServer::new(|| {
        App::new()
            .route("/pii-detection", web::post().to(pii_detection_handler))
            .route("/analyze", web::post().to(analyze_handler))
    })
    .bind("127.0.0.1:8080")?
    .run()
    .await
}
