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
use std::sync::Arc;
use tokio::sync::Mutex;
use std:: collections::HashMap;

mod pii_service;
mod models;

// Add this at the top after imports
const TRAY_ICON_BYTES: &[u8] = include_bytes!("../icons/logo.png");

// The database pool is now guaranteed to be initialized before any commands are called.
pub struct AppState {
    db: Arc<Mutex<SqlitePool>>,
    sessions: Arc<Mutex<HashMap<String, User>>>, // Store user sessions
}

//Add session tocken generation
fn generate_session_token() -> String {
    use std::time::{SystemTime, UNIX_EPOCH};
    let timestamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_nanos();
    format!("session_{}", timestamp)
}

#[tauri::command]
async fn login(username: &str, password: &str, state: State<'_, AppState>) -> Result<String, String> {
    let pool = state.db.lock().await;
    let user = match sqlx::query_as::<_, User>("SELECT id, username, email, password_hash FROM users WHERE username = ?")
        .bind(username)
        .fetch_one(&*pool)
        .await
    {
        Ok(user) => user,
        Err(_) => return Err("Invalid username or password".to_string()),
    };

    match verify(password, &user.password_hash) {
        Ok(true) => {
            // Generate session token
            let session_token = generate_session_token();
            // Store session in memory
            state.sessions.lock().await.insert(session_token.clone(), user.clone());
            Ok(session_token)
        },
        _ => Err("Invalid username or password".to_string()),
    }
}

#[tauri::command]
async fn validate_session(token: String, state: State<'_, AppState>) -> Result<UserFrontend, String> {
    let sessions = state.sessions.lock().await;
    if let Some(user) = sessions.get(&token) {
        Ok(UserFrontend {
            id: user.id,
            username: user.username.clone(),
            email: user.email.clone(),
        })
    } else {
        Err("Invalid session token".to_string())
    }
}

#[tauri::command]
async fn logout(token: String, state: State<'_, AppState>) -> Result<String, String> {
    let mut sessions = state.sessions.lock().await;
    if sessions.remove(&token).is_some() {
        Ok("Logged out successfully".to_string())
    } else {
        Err("Invalid session token".to_string())
    }
}

#[tauri::command]
fn analyze_text_for_pii(text: String) -> Vec<String> {
    pii_service::analyze_text(&text)
}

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

#[derive(Serialize, Clone)]
pub struct UserFrontend {
    pub id: i32,
    pub username: String,
    pub email: String,
}

#[derive(sqlx::FromRow, Serialize, Deserialize, Clone)]
pub struct User {
    pub id: i32,
    pub username: String,
    pub email: String,
    pub password_hash: String,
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

// FIXED: Proper database access with mutex handling
#[tauri::command]
async fn handle_pii_detection(detection: PIIDetection, state: State<'_, AppState>) -> Result<String, String> {
    println!("PII detected from browser: {:?}", detection);
    
    let pool = state.db.lock().await;
    // Store in database
    let result = sqlx::query(
        "INSERT INTO pii_detections (pii_type, content, url, timestamp, severity) VALUES (?, ?, ?, ?, ?)"
    )
    .bind(&detection.pii_type)
    .bind(&detection.content)
    .bind(&detection.url)
    .bind(&detection.timestamp)
    .bind(&detection.severity)
    .execute(&*pool)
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
                // Send PII detection to frontend
                let _ = app_handle.emit("pii-detected", &pii_data);
                
                // Show system notification
                show_pii_notification(&pii_data);
                
                // Log to database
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

// FIXED: Proper database access with mutex handling
async fn log_pii_detection(detection: PIIDetection, state: &State<'_, AppState>) -> Result<(), String> {
    let pool = state.db.lock().await;
    sqlx::query(
        "INSERT INTO pii_detections (pii_type, content, url, timestamp, severity) VALUES (?, ?, ?, ?, ?)"
    )
    .bind(&detection.pii_type)
    .bind(&detection.content)
    .bind(&detection.url)
    .bind(&detection.timestamp)
    .bind(&detection.severity)
    .execute(&*pool)
    .await
    .map_err(|e| format!("Database error: {}", e))?;
    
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
        if let Ok(regex) = regex::Regex::new(pattern) {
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
    println!("🚨 PII DETECTED: {} on {}", detection.pii_type, detection.url);
}

// FIXED: All database commands with proper mutex handling
#[tauri::command]
async fn test_db_connection(state: State<'_, AppState>) -> Result<String, String> {
    let pool = state.db.lock().await;
    let result = sqlx::query_as::<_, (i32,)>("SELECT 1")
        .fetch_one(&*pool)
        .await;

    match result {
        Ok(_) => Ok("Database connection successful!".to_string()),
        Err(e) => Err(format!("Database connection failed: {}", e)),
    }
}

#[tauri::command]
async fn get_avoidance_logs(state: State<'_, AppState>) -> Result<Vec<models::UserPrompt>, String> {
    let pool = state.db.lock().await;
    let mut prompts = match sqlx::query_as::<_, models::UserPrompt>("SELECT * FROM user_prompts ORDER BY created_at DESC")
        .fetch_all(&*pool)
        .await
    {
        Ok(logs) => logs,
        Err(e) => return Err(format!("Failed to fetch avoidance logs: {}", e)),
    };

    for prompt in &mut prompts {
        let pii_entities = match sqlx::query_as::<_, models::PiiEntity>("SELECT * FROM pii_entities WHERE user_prompt_id = ?")
            .bind(prompt.id)
            .fetch_all(&*pool)
            .await
        {
            Ok(entities) => entities,
            Err(e) => return Err(format!("Failed to fetch PII entities: {}", e)),
        };
        prompt.pii_entities = pii_entities;
    }

    Ok(prompts)
}

#[tauri::command]
async fn get_dashboard_stats(state: State<'_, AppState>) -> Result<models::DashboardStats, String> {
    let pool = state.db.lock().await;
    let stats = match sqlx::query_as::<_, models::DashboardStats>(
        "SELECT \
            COUNT(*) as total_prompts, \
            SUM(CASE WHEN user_accepted = 1 THEN 1 ELSE 0 END) as accepted, \
            SUM(CASE WHEN user_accepted = 0 THEN 1 ELSE 0 END) as rejected \
         FROM user_prompts"
    )
    .fetch_one(&*pool)
    .await
    {
        Ok(stats) => stats,
        Err(e) => return Err(format!("Failed to fetch dashboard stats: {}", e)),
    };
    Ok(stats)
}

#[tauri::command]
async fn get_pii_analytics_data(
    sources: Vec<String>,
    start_date: Option<String>,
    end_date: Option<String>,
    state: State<'_, AppState>,
) -> Result<Vec<models::PiiAnalyticsData>, String> {
    let pool = state.db.lock().await;

    let mut query_str = "SELECT pe.entity_type as name, COUNT(*) as value \
                         FROM pii_entities pe \
                         JOIN user_prompts up ON pe.user_prompt_id = up.id"
        .to_string();
    
    let mut conditions = Vec::new();

    if !sources.is_empty() {
        let placeholders = sources.iter().map(|_| "?").collect::<Vec<_>>().join(",");
        conditions.push(format!("up.source_app IN ({})", placeholders));
    }

    if let Some(start) = &start_date {
        if !start.is_empty() {
            conditions.push("pe.created_at >= ?".to_string());
        }
    }

    if let Some(end) = &end_date {
        if !end.is_empty() {
            conditions.push("pe.created_at <= ?".to_string());
        }
    }

    if !conditions.is_empty() {
        query_str.push_str(" WHERE ");
        query_str.push_str(&conditions.join(" AND "));
    }

    query_str.push_str(" GROUP BY pe.entity_type");

    let mut query = sqlx::query_as::<_, models::PiiAnalyticsData>(&query_str);

    if !sources.is_empty() {
        for source in &sources {
            query = query.bind(source);
        }
    }

    if let Some(start) = &start_date {
        if !start.is_empty() {
            query = query.bind(start);
        }
    }

    if let Some(end) = &end_date {
        if !end.is_empty() {
            query = query.bind(end);
        }
    }

    let data = match query.fetch_all(&*pool).await {
        Ok(data) => data,
        Err(e) => return Err(format!("Failed to fetch PII analytics data: {}", e)),
    };

    Ok(data)
}

#[tauri::command]
async fn get_app_comparison_data(state: State<'_, AppState>) -> Result<Vec<models::AppComparisonData>, String> {
    let pool = state.db.lock().await;
    let data = match sqlx::query_as::<_, models::AppComparisonData>(
        "SELECT source_app as name, COUNT(*) as value FROM user_prompts GROUP BY source_app"
    )
    .fetch_all(&*pool)
    .await
    {
        Ok(data) => data,
        Err(e) => return Err(format!("Failed to fetch app comparison data: {}", e)),
    };
    Ok(data)
}

#[tauri::command]
async fn get_detection_logs(state: State<'_, AppState>) -> Result<Vec<models::PiiDetectionLog>, String> {
    let pool = state.db.lock().await;
    match sqlx::query_as::<_, models::PiiDetectionLog>("SELECT * FROM pii_detections ORDER BY timestamp DESC")
        .fetch_all(&*pool)
        .await
    {
        Ok(logs) => Ok(logs),
        Err(e) => Err(format!("Failed to fetch detection logs: {}", e)),
    }
}

#[tauri::command]
async fn get_source_apps(state: State<'_, AppState>) -> Result<Vec<String>, String> {
    let pool = state.db.lock().await;
    let source_apps = match sqlx::query_as::<_, (String,)>("SELECT DISTINCT source_app FROM user_prompts WHERE source_app IS NOT NULL AND source_app != '' ORDER BY source_app")
        .fetch_all(&*pool)
        .await
    {
        Ok(apps) => apps.into_iter().map(|(name,)| name).collect(),
        Err(e) => return Err(format!("Failed to fetch source apps: {}", e)),
    };
    Ok(source_apps)
}

#[tauri::command]
async fn get_pii_values_by_type(
    pii_type: String,
    sources: Vec<String>,
    start_date: Option<String>,
    end_date: Option<String>,
    state: State<'_, AppState>,
) -> Result<Vec<String>, String> {
    let pool = state.db.lock().await;

    let mut query_str = "SELECT pe.entity_value FROM pii_entities pe \
                         JOIN user_prompts up ON pe.user_prompt_id = up.id"
        .to_string();

    let mut conditions = vec!["pe.entity_type = ?".to_string()];

    if !sources.is_empty() {
        let placeholders = sources.iter().map(|_| "?").collect::<Vec<_>>().join(",");
        conditions.push(format!("up.source_app IN ({})", placeholders));
    }

    if let Some(start) = &start_date {
        if !start.is_empty() {
            conditions.push("pe.created_at >= ?".to_string());
        }
    }

    if let Some(end) = &end_date {
        if !end.is_empty() {
            conditions.push("pe.created_at <= ?".to_string());
        }
    }

    if !conditions.is_empty() {
        query_str.push_str(" WHERE ");
        query_str.push_str(&conditions.join(" AND "));
    }

    let mut query = sqlx::query_as::<_, (String,)>(&query_str);

    query = query.bind(pii_type);

    if !sources.is_empty() {
        for source in &sources {
            query = query.bind(source);
        }
    }

    if let Some(start) = &start_date {
        if !start.is_empty() {
            query = query.bind(start);
        }
    }

    if let Some(end) = &end_date {
        if !end.is_empty() {
            query = query.bind(end);
        }
    }

    let values = match query.fetch_all(&*pool).await {
        Ok(vals) => vals.into_iter().map(|(val,)| val).collect(),
        Err(e) => return Err(format!("Failed to fetch PII values: {}", e)),
    };

    Ok(values)
}

#[tauri::command]
async fn register(username: &str, email: &str, password: &str, state: State<'_, AppState>) -> Result<String, String> {
    let pool = state.db.lock().await;
    let hashed_password = hash(password, DEFAULT_COST).map_err(|e| format!("Failed to hash password: {}", e))?;

    let result = sqlx::query("INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)")
        .bind(username)
        .bind(email)
        .bind(&hashed_password)
        .execute(&*pool)
        .await;

    match result {
        Ok(_) => Ok("User registered successfully".to_string()),
        Err(e) => Err(format!("Failed to register user: {}", e)),
    }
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
                        "quit" => {
                            println!("Quitting application...");
                            app.exit(0);
                        }
                        "show" => {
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
            validate_session,
            logout,
            handle_pii_detection,
            start_browser_monitoring,
            analyze_text_for_pii,
            get_avoidance_logs,
            get_detection_logs,
            get_dashboard_stats,
            get_pii_analytics_data,
            get_app_comparison_data,
            get_source_apps,
            get_pii_values_by_type
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
