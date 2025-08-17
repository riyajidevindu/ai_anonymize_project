use sqlx::sqlite::SqlitePool;
use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::Mutex;

use crate::models::User;

use tauri::AppHandle;

// The database pool is now guaranteed to be initialized before any commands are called.
#[derive(Clone)]
pub struct AppState {
    pub db: Arc<Mutex<SqlitePool>>,
    pub sessions: Arc<Mutex<HashMap<String, User>>>, // Store user sessions
    pub app_handle: AppHandle,
}

//Add session tocken generation
pub fn generate_session_token() -> String {
    use std::time::{SystemTime, UNIX_EPOCH};
    let timestamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_nanos();
    format!("session_{}", timestamp)
}
