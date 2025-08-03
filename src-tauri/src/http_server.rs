use actix_cors::Cors;
use actix_web::{web, App, HttpServer, Responder, HttpResponse};
use serde::{Deserialize, Serialize};
use crate::pii_service;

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

    // Log detections for debugging
    println!("Detections: {:?}", detections);

    HttpResponse::Ok().json(AnalyzeResponse {
        pii_detections: detections,
    })
}

pub async fn run_http_server() -> std::io::Result<()> {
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
