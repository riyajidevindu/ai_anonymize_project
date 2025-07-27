use sqlx::sqlite::{SqlitePool, SqlitePoolOptions};
use tauri::{
    image::Image,
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Manager, State, Emitter
};
use std::fs;
use serde::{Serialize, Deserialize};
use bcrypt::{hash, verify, DEFAULT_COST};
use image::GenericImageView;

use std::time::Duration;
use tokio::time::interval;
use chrono;

// Add this at the top after imports
const TRAY_ICON_BYTES: &[u8] = include_bytes!("../icons/logo.png");

// Add this struct for browser monitoring
#[derive(Clone)]
struct BrowserMonitor {
    is_running: bool,
}

#[derive(Serialize, Deserialize, Debug)]
struct PIIDetection {
    pii_type: String,
    content: String,
    url: String,
    timestamp: String,
    severity: String,
}

// Helper function to create Image from PNG bytes
fn create_tray_icon() -> Result<Image<'static>, Box<dyn std::error::Error>> {
    let img = image::load_from_memory(TRAY_ICON_BYTES)?;
    let rgba = img.to_rgba8();
    let (width, height) = img.dimensions();
    Ok(Image::new_owned(rgba.into_raw(), width, height))
}

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
async fn handle_pii_detection(detection: PIIDetection, state: State<'_, AppState>) -> Result<String, String> {
    println!("PII detected from browser: {:?}", detection);
    
    // Store in database
    let result = sqlx::query(
        "INSERT INTO pii_detections (pii_type, content, url, timestamp, severity) VALUES (?, ?, ?, ?, ?)"
    )
    .bind(&detection.pii_type)
    .bind(&detection.content)
    .bind(&detection.url)
    .bind(&detection.timestamp)
    .bind(&detection.severity)
    .execute(&state.db)
    .await;

    match result {
        Ok(_) => {
            // Show notification in system tray
            show_pii_notification(&detection);
            Ok("PII detection logged successfully".to_string())
        },
        Err(e) => Err(format!("Failed to log PII detection: {}", e)),
    }
}

#[tauri::command]
async fn start_browser_monitoring(app_handle: tauri::AppHandle) -> Result<String, String> {
    println!("Starting browser content monitoring...");
    
    let handle = app_handle.clone();
    
    // Spawn background task for monitoring
    tauri::async_runtime::spawn(async move {
        monitor_browser_content(handle).await;
    });
    
    Ok("Browser monitoring started".to_string())
}

async fn monitor_browser_content(app_handle: tauri::AppHandle) {
    let mut interval = interval(Duration::from_secs(2)); // Check every 2 seconds
    
    loop {
        interval.tick().await;
        
        // Check active browser windows and their content
        if let Ok(content) = get_active_browser_content().await {
            if let Some(pii_data) = detect_pii_in_content(&content) {
                // Send PII detection to frontend - Fix: use emit instead of emit_all
                let _ = app_handle.emit("pii-detected", &pii_data);
                
                // Show system notification - Fix: use the correct function name
                show_pii_notification(&pii_data);
                
                // Log to database - Fix: add the missing function
                if let Some(app_state) = app_handle.try_state::<AppState>() {
                    let _ = log_pii_detection(pii_data, &app_state).await;
                }
            }
        }
    }
}

// Function to get active browser content (Windows-specific)
async fn get_active_browser_content() -> Result<String, String> {
    // For testing purposes, simulate different types of content
    use std::time::{SystemTime, UNIX_EPOCH};
    let timestamp = SystemTime::now().duration_since(UNIX_EPOCH)
        .map_err(|e| format!("Time error: {}", e))?
        .as_secs();
    
    // Rotate between different test scenarios
    let test_scenarios = [
        "Hello, my email is test@example.com",
        "My phone number is 555-123-4567", 
        "SSN: 123-45-6789",
        "Credit card: 4532 1234 5678 9012",
        "No PII data here",
    ];
    
    let scenario_index = (timestamp / 10) % test_scenarios.len() as u64;
    Ok(test_scenarios[scenario_index as usize].to_string())
}

// Add the missing log_pii_detection function
async fn log_pii_detection(detection: PIIDetection, state: &State<'_, AppState>) -> Result<(), sqlx::Error> {
    sqlx::query(
        "INSERT INTO pii_detections (pii_type, content, url, timestamp, severity) VALUES (?, ?, ?, ?, ?)"
    )
    .bind(&detection.pii_type)
    .bind(&detection.content)
    .bind(&detection.url)
    .bind(&detection.timestamp)
    .bind(&detection.severity)
    .execute(&state.db)
    .await?;
    
    Ok(())
}

fn detect_pii_in_content(content: &str) -> Option<PIIDetection> {
    let patterns = [
        (r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b", "email"),
        (r"\b\d{3}-?\d{2}-?\d{4}\b", "ssn"),
        (r"\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b", "credit_card"),
        (r"(\+\d{1,3}[- ]?)?\d{10}", "phone"),
    ];
    
    for (pattern, pii_type) in patterns {
        if let Ok(regex) = regex::Regex::new(pattern) { // Use full path instead of import
            if let Some(captures) = regex.find(content) {
                return Some(PIIDetection {
                    pii_type: pii_type.to_string(),
                    content: captures.as_str().to_string(),
                    url: "Unknown".to_string(),
                    timestamp: chrono::Utc::now().to_rfc3339(),
                    severity: "medium".to_string(),
                });
            }
        }
    }
    None
}

fn show_pii_notification(detection: &PIIDetection) {
    // You can use system notifications here
    println!("🚨 PII DETECTED: {} on {}", detection.pii_type, detection.url);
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
                let pool = setup_database(handle.clone())
                    .await
                    .expect("Failed to setup database");
                handle.manage(AppState { db: pool });
            });

                // Create menu items with unique IDs
            let show = MenuItem::with_id(app.handle(), "show", "Show", true, None::<&str>)?;
            let quit = MenuItem::with_id(app.handle(), "quit", "Quit", true, None::<&str>)?;
            let start_monitor = MenuItem::with_id(app.handle(), "start_monitor", "Start Monitoring", true, None::<&str>)?;
            let tray_menu = Menu::new(app.handle())?;
            tray_menu.append(&show)?;
            tray_menu.append(&quit)?;
            tray_menu.append(&start_monitor)?;

              // Create the tray icon using the helper function
            let tray_icon = create_tray_icon().map_err(|e| format!("Failed to create tray icon: {}", e))?;

           let _tray = TrayIconBuilder::new()
                .icon(tray_icon)
                .menu(&tray_menu)
                .on_menu_event(move |app, event| {
                      println!("Menu event received: {:?}", event.id());
                    match event.id().as_ref() {
                        "quit" => {  // Changed from "Quit" to "quit" to match menu item ID
                            println!("Quitting application...");
                            app.exit(0);
                        }
                        "show" => {  // Changed from "Show" to "show" to match menu item ID
                            println!("Showing window...");
                            if let Some(window) = app.get_webview_window("main") {
                                let _ = window.show();
                                let _ = window.set_focus();
                                let _ = window.unminimize();
                            }
                        }
                         "start_monitor" => {
                    println!("Starting PII monitoring...");
                    let app_clone = app.clone();
                    tauri::async_runtime::spawn(async move {
                        let _ = start_browser_monitoring(app_clone).await;
                    });
                }
                _ => {
                    println!("Unknown menu event: {:?}", event.id()); 
                }
            }
        })
                .build(app.handle())?;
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
            test_db_connection,
            register,
            login,
            handle_pii_detection,
            start_browser_monitoring 
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
