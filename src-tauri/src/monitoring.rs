use serde::{Deserialize, Serialize};
use tauri::{State, Emitter};
use tauri::Manager;
use tokio::time::{interval, Duration};

use crate::state::AppState;

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct PIIDetection {
    pub pii_type: String,
    pub content: String,
    pub url: String,
    pub timestamp: String,
    pub severity: String,
}

#[tauri::command]
pub fn analyze_text_for_pii(text: String) -> Vec<crate::pii_service::PiiDetection> {
    crate::pii_service::analyze_text(&text)
}

#[tauri::command]
pub async fn handle_pii_detection(
    detection: PIIDetection,
    state: State<'_, AppState>,
) -> Result<String, String> {
    println!("PII detected from browser: {:?}", detection);

    let pool = state.db.lock().await;
    // Store in database
    let result = sqlx::query(
        "INSERT INTO pii_detections (pii_type, content, url, timestamp, severity) VALUES (?, ?, ?, ?, ?)",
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
        }
        Err(e) => Err(format!("Failed to log PII detection: {}", e)),
    }
}

#[tauri::command]
pub async fn start_browser_monitoring(app_handle: tauri::AppHandle) -> Result<String, String> {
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
                let app_state = app_handle.state::<AppState>();
                let _ = log_pii_detection(pii_data, &app_state).await;
            }
        }
    }
}

// Function to get active browser content (Windows-specific)
async fn get_active_browser_content() -> Result<String, String> {
    // For testing purposes, simulate different types of content
    use std::time::{SystemTime, UNIX_EPOCH};
    let timestamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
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

async fn log_pii_detection(
    detection: PIIDetection,
    state: &State<'_, AppState>,
) -> Result<(), String> {
    let pool = state.db.lock().await;
    sqlx::query(
        "INSERT INTO pii_detections (pii_type, content, url, timestamp, severity) VALUES (?, ?, ?, ?, ?)",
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
