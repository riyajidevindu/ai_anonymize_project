use sqlx::sqlite::{SqlitePool, SqlitePoolOptions};
use tauri::{Manager, State};
use std::fs;
use serde::{Serialize, Deserialize};
use bcrypt::{hash, verify, DEFAULT_COST};

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[derive(sqlx::FromRow, Serialize, Deserialize)]
pub struct User {
    pub id: i32,
    pub username: String,
    pub email: String,
    pub password_hash: String,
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

#[tauri::command]
async fn register(username: &str, email: &str, password: &str, state: State<'_, AppState>) -> Result<String, String> {
    let hashed_password = hash(password, DEFAULT_COST).map_err(|e| format!("Failed to hash password: {}", e))?;

    let result = sqlx::query("INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)")
        .bind(username)
        .bind(email)
        .bind(&hashed_password)
        .execute(&state.db)
        .await;

    match result {
        Ok(_) => Ok("User registered successfully".to_string()),
        Err(e) => Err(format!("Failed to register user: {}", e)),
    }
}

#[tauri::command]
async fn login(username: &str, password: &str, state: State<'_, AppState>) -> Result<String, String> {
    let user = match sqlx::query_as::<_, User>("SELECT id, username, email, password_hash FROM users WHERE username = ?")
        .bind(username)
        .fetch_one(&state.db)
        .await
    {
        Ok(user) => user,
        Err(_) => return Err("Invalid username or password".to_string()),
    };

    match verify(password, &user.password_hash) {
        Ok(true) => Ok("Login successful".to_string()),
        _ => Err("Invalid username or password".to_string()),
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

    // Run migrations
    sqlx::migrate!("../migrations").run(&pool).await?;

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
        .invoke_handler(tauri::generate_handler![greet, test_db_connection, register, login])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
