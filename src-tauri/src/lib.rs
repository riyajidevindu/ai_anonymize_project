use sqlx::sqlite::{SqlitePool, SqlitePoolOptions};
use tauri::Manager;
use std::fs;
use std::sync::Arc;
use tokio::sync::Mutex;
use std::collections::HashMap;

pub mod pii_service;
pub mod http_server;
mod models;
mod state;
mod auth;
mod monitoring;
mod db_queries;
mod tray;
mod keyboard_hook;

use state::AppState;

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

async fn setup_database(app_handle: tauri::AppHandle) -> Result<SqlitePool, Box<dyn std::error::Error + Send + Sync>> {
    let app_data_dir = app_handle.path().app_data_dir().expect("Failed to get app data dir");
    println!("App data directory: {:?}", app_data_dir);

    if !app_data_dir.exists() {
        println!("App data directory does not exist, creating it...");
        fs::create_dir_all(&app_data_dir).expect("Failed to create app data directory");
    }

    let db_path = app_data_dir.join("pii_monitoring_db.db");
    println!("Database path: {:?}", db_path);

    let pool = SqlitePoolOptions::new()
        .max_connections(5)
        .connect(&format!("sqlite:{}?mode=rwc", db_path.to_str().unwrap()))
        .await?;

    // Run migrations
    sqlx::migrate!("../migrations").run(&pool).await?;

    println!("Database setup successful. Database file located at: {}", db_path.to_str().unwrap());

    Ok(pool)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            // Initialize the PII detection model
            pii_service::initialize_model();

            // Block on the database setup so that the state is initialized before the app runs
            let handle = app.handle().clone();
            let pool = tauri::async_runtime::block_on(setup_database(handle))
                .expect("Failed to setup database. The application cannot start.");

            // Manage the fully initialized state
            app.manage(AppState {
                db: Arc::new(Mutex::new(pool)),
                sessions: Arc::new(Mutex::new(HashMap::new()))
            });

            // Setup system tray
            if let Err(e) = tray::setup_tray(app) {
                eprintln!("Failed to setup tray: {}", e);
            }

            // The HTTP server is now a separate binary and should be started manually.

            // Set the keyboard hook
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
