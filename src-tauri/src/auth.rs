use bcrypt::{hash, verify, DEFAULT_COST};
use tauri::State;

use crate::models::{User, UserFrontend};
use crate::state::{generate_session_token, AppState};

#[tauri::command]
pub async fn login(
    username: &str,
    password: &str,
    state: State<'_, AppState>,
) -> Result<String, String> {
    let pool = state.db.lock().await;
    let user = match sqlx::query_as::<_, User>(
        "SELECT id, username, email, password_hash FROM users WHERE username = ?",
    )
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
            state
                .sessions
                .lock()
                .await
                .insert(session_token.clone(), user.clone());
            Ok(session_token)
        }
        _ => Err("Invalid username or password".to_string()),
    }
}

#[tauri::command]
pub async fn validate_session(
    token: String,
    state: State<'_, AppState>,
) -> Result<UserFrontend, String> {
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
pub async fn logout(token: String, state: State<'_, AppState>) -> Result<String, String> {
    let mut sessions = state.sessions.lock().await;
    if sessions.remove(&token).is_some() {
        Ok("Logged out successfully".to_string())
    } else {
        Err("Invalid session token".to_string())
    }
}

#[tauri::command]
pub async fn register(
    username: &str,
    email: &str,
    password: &str,
    state: State<'_, AppState>,
) -> Result<String, String> {
    let pool = state.db.lock().await;
    let hashed_password =
        hash_password(password).map_err(|e| format!("Failed to hash password: {}", e))?;

    let result =
        sqlx::query("INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)")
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

pub fn hash_password(password: &str) -> Result<String, bcrypt::BcryptError> {
    hash(password, DEFAULT_COST)
}
