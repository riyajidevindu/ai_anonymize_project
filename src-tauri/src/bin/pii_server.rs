use actix_cors::Cors;
use actix_web::{web, App, HttpServer, Responder, HttpResponse};
use serde::{Deserialize, Serialize};

// This will be a standalone binary, so we need to bring in the pii_service logic.
// We assume the pii_service is part of the library crate.
use pii_data_monitor_desktop_application_lib::pii_service;

#[derive(Deserialize)]
struct AnalyzeRequest {
    text: String,
}

#[derive(Serialize)]
struct AnalyzeResponse {
    #[serde(rename = "piiDetections")]
    pii_detections: Vec<pii_service::PiiDetection>,
}

async fn pii_detection(req: web::Json<AnalyzeRequest>) -> impl Responder {
    let detections = pii_service::analyze_text(&req.text);
    HttpResponse::Ok().json(AnalyzeResponse {
        pii_detections: detections,
    })
}

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    // Initialize the PII model just like in the main app
    pii_service::initialize_model();
    println!("PII Server is running at http://127.0.0.1:8080");

    HttpServer::new(move || {
        let cors = Cors::default()
            .allow_any_origin()
            .allow_any_method()
            .allow_any_header();

        App::new()
            .wrap(cors)
            .route("/pii-detection", web::post().to(pii_detection))
    })
    .workers(1)
    .bind("127.0.0.1:8080")?
    .run()
    .await
}
