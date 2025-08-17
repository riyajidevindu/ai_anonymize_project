// This is the entry point for the separate HTTP server binary.
// It is not part of the main Tauri application.

// You need to bring the library into scope
use pii_data_monitor_desktop_application_lib::{http_server, pii_service};

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    // Initialize the PII detection model
    pii_service::initialize_model();

    // Run the HTTP server
    http_server::run_http_server().await
}
