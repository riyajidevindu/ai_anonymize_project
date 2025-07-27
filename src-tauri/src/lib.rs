use sqlx::sqlite::{SqlitePool, SqlitePoolOptions};
use tauri::{
    image::Image,
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Manager, State,
};
use std::fs;
use serde::{Serialize, Deserialize};
use bcrypt::{hash, verify, DEFAULT_COST};
use image::GenericImageView;

// Add this at the top after imports
const TRAY_ICON_BYTES: &[u8] = include_bytes!("../icons/logo.png");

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
            let tray_menu = Menu::new(app.handle())?;
            tray_menu.append(&show)?;
            tray_menu.append(&quit)?;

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
            login
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
