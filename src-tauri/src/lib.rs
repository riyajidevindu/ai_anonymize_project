use sqlx::sqlite::{SqlitePool, SqlitePoolOptions};
use tauri::{Manager, State};
use std::fs;

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

pub struct AppState {
    db: SqlitePool,
}

#[tauri::command]
async fn test_db_connection(state: State<'_, AppState>) -> Result<String, String> {
    let result = sqlx::query_as::<_, (i32,)>("SELECT 1")
        .fetch_one(&state.db)
        .await;

    match result {
        Ok(_) => Ok("Database connection successful!".to_string()),
        Err(e) => Err(format!("Database connection failed: {}", e)),
    }
}

async fn setup_database(app_handle: tauri::AppHandle) -> Result<SqlitePool, Box<dyn std::error::Error>> {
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

    // Here you can run migrations or initial setup queries
    sqlx::query(
        "CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL
        );"
    )
    .execute(&pool)
    .await?;

    println!("Database setup successful. Database file located at: {}", db_path.to_str().unwrap());

    Ok(pool)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                let pool = setup_database(handle.clone()).await.expect("Failed to setup database");
                handle.manage(AppState { db: pool });
            });
            Ok(())
        })
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![greet, test_db_connection])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
