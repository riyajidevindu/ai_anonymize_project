use tauri::State;
use crate::{models, state::AppState, PiiDetection};
use crate::auth::hash_password;
use sqlx::Transaction;
use sqlx::Sqlite;

#[tauri::command]
pub async fn test_db_connection(state: State<'_, AppState>) -> Result<String, String> {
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
pub async fn get_avoidance_logs(
    state: State<'_, AppState>,
) -> Result<Vec<models::UserPrompt>, String> {
    let pool = state.db.lock().await;
    let mut prompts =
        match sqlx::query_as::<_, models::UserPrompt>("SELECT * FROM user_prompts ORDER BY created_at DESC")
            .fetch_all(&*pool)
            .await
        {
            Ok(logs) => logs,
            Err(e) => return Err(format!("Failed to fetch avoidance logs: {}", e)),
        };

    for prompt in &mut prompts {
        let pii_entities = match sqlx::query_as::<_, models::PiiEntity>(
            "SELECT * FROM pii_entities WHERE user_prompt_id = ?",
        )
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
pub async fn get_dashboard_stats(
    state: State<'_, AppState>,
) -> Result<models::DashboardStats, String> {
    let pool = state.db.lock().await;
    let stats = match sqlx::query_as::<_, models::DashboardStats>(
        "SELECT \
            COUNT(*) as total_prompts, \
            SUM(CASE WHEN user_accepted = 1 THEN 1 ELSE 0 END) as accepted, \
            SUM(CASE WHEN user_accepted = 0 THEN 1 ELSE 0 END) as rejected \
         FROM user_prompts",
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
pub async fn get_pii_analytics_data(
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
pub async fn get_app_comparison_data_app_wise(
    sources: Vec<String>,
    start_date: Option<String>,
    end_date: Option<String>,
    state: State<'_, AppState>,
) -> Result<Vec<models::PiiAnalyticsData>, String> {
    let pool = state.db.lock().await;
    
    // Enhanced logging
    println!("📅 start_date received: {:?}", start_date);
    println!("📅 end_date received: {:?}", end_date);
    println!("📱 sources: {:?}", sources);

    let mut query_str = "SELECT source_app as name, COUNT(*) as value FROM user_prompts".to_string();
    let mut conditions = Vec::new();

    if !sources.is_empty() {
        let placeholders = sources.iter().map(|_| "?").collect::<Vec<_>>().join(",");
        conditions.push(format!("source_app IN ({})", placeholders));
    }

    // Fix date filtering - use DATE() function for consistent comparison
    if let Some(start) = &start_date {
        if !start.is_empty() {
            println!("✅ Adding start_date condition: {}", start);
            conditions.push("DATE(created_at) >= DATE(?)".to_string());
        } else {
            println!("⚠️ start_date is empty string");
        }
    }

    if let Some(end) = &end_date {
        if !end.is_empty() {
            println!("✅ Adding end_date condition: {}", end);
            conditions.push("DATE(created_at) <= DATE(?)".to_string());
        } else {
            println!("⚠️ end_date is empty string");
        }
    }

    if !conditions.is_empty() {
        query_str.push_str(" WHERE ");
        query_str.push_str(&conditions.join(" AND "));
    }

    query_str.push_str(" GROUP BY source_app ORDER BY source_app");
    
    // Log the final query
    println!("🔍 Final query: {}", query_str);

    let mut query = sqlx::query_as::<_, models::PiiAnalyticsData>(&query_str);

    // Bind parameters in the same order they appear in the query
    if !sources.is_empty() {
        for source in &sources {
            println!("🔗 Binding source: {}", source);
            query = query.bind(source);
        }
    }

    if let Some(start) = &start_date {
        if !start.is_empty() {
            println!("🔗 Binding start_date: {}", start);
            query = query.bind(start);
        }
    }

    if let Some(end) = &end_date {
        if !end.is_empty() {
            println!("🔗 Binding end_date: {}", end);
            query = query.bind(end);
        }
    }

    let data = match query.fetch_all(&*pool).await {
        Ok(data) => {
            println!("✅ Query successful, returned {} rows", data.len());
            for row in &data {
                println!("📊 Result: name={}, value={}", row.name, row.value);
            }
            data
        },
        Err(e) => {
            println!("❌ Query failed: {}", e);
            return Err(format!("Failed to fetch prompt analytics App wise: {}", e));
        }
    };

    Ok(data)
}

#[tauri::command]
pub async fn get_app_comparison_data(
    state: State<'_, AppState>,
) -> Result<Vec<models::AppComparisonData>, String> {
    let pool = state.db.lock().await;
    let data = match sqlx::query_as::<_, models::AppComparisonData>(
        "SELECT source_app as name, COUNT(*) as value FROM user_prompts GROUP BY source_app",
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
pub async fn get_detection_logs(
    state: State<'_, AppState>,
) -> Result<Vec<models::PiiDetectionLog>, String> {
    let pool = state.db.lock().await;
    match sqlx::query_as::<_, models::PiiDetectionLog>(
        "SELECT * FROM pii_detections ORDER BY timestamp DESC",
    )
    .fetch_all(&*pool)
    .await
    {
        Ok(logs) => Ok(logs),
        Err(e) => Err(format!("Failed to fetch detection logs: {}", e)),
    }
}

#[tauri::command]
pub async fn get_source_apps(state: State<'_, AppState>) -> Result<Vec<String>, String> {
    let pool = state.db.lock().await;
    let source_apps = match sqlx::query_as::<_, (String,)>(
        "SELECT DISTINCT source_app FROM user_prompts WHERE source_app IS NOT NULL AND source_app != '' ORDER BY source_app",
    )
    .fetch_all(&*pool)
    .await
    {
        Ok(apps) => apps.into_iter().map(|(name,)| name).collect(),
        Err(e) => return Err(format!("Failed to fetch source apps: {}", e)),
    };
    Ok(source_apps)
}

#[tauri::command]
pub async fn get_pii_values_by_type(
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
pub async fn get_user_profile(
    state: State<'_, AppState>,
    id: i32,
) -> Result<models::UserFrontend, String> {
    let pool = state.db.lock().await;
    let user = match sqlx::query_as::<_, models::User>("SELECT * FROM users WHERE id = ?")
        .bind(id)
        .fetch_one(&*pool)
        .await
    {
        Ok(user) => user,
        Err(e) => return Err(format!("Failed to fetch user profile: {}", e)),
    };

    Ok(models::UserFrontend {
        id: user.id,
        username: user.username,
        email: user.email,
    })
}

#[tauri::command]
pub async fn update_user_profile(
    state: State<'_, AppState>,
    id: i32,
    username: String,
    email: String,
    password: Option<String>,
) -> Result<models::UserFrontend, String> {
    let pool = state.db.lock().await;

    if let Some(pass) = password {
        let password_hash = hash_password(&pass).map_err(|e| e.to_string())?;
        match sqlx::query("UPDATE users SET username = ?, email = ?, password_hash = ? WHERE id = ?")
            .bind(&username)
            .bind(&email)
            .bind(&password_hash)
            .bind(id)
            .execute(&*pool)
            .await
        {
            Ok(_) => (),
            Err(e) => return Err(format!("Failed to update user profile: {}", e)),
        };
    } else {
        match sqlx::query("UPDATE users SET username = ?, email = ? WHERE id = ?")
            .bind(&username)
            .bind(&email)
            .bind(id)
            .execute(&*pool)
            .await
        {
            Ok(_) => (),
            Err(e) => return Err(format!("Failed to update user profile: {}", e)),
        };
    }

    let updated_user = match sqlx::query_as::<_, models::User>("SELECT * FROM users WHERE id = ?")
        .bind(id)
        .fetch_one(&*pool)
        .await
    {
        Ok(user) => user,
        Err(e) => return Err(format!("Failed to fetch updated user profile: {}", e)),
    };

    Ok(models::UserFrontend {
        id: updated_user.id,
        username: updated_user.username,
        email: updated_user.email,
    })
}

#[tauri::command]
pub async fn get_pii_data_report(
    state: State<'_, AppState>,
    sources: Vec<String>,
    pii_types: Vec<String>,
    start_date: Option<String>,
    end_date: Option<String>,
) -> Result<Vec<models::PiiDataReportData>, String> {
    let pool = state.db.lock().await;

    let mut query_str = "SELECT pe.entity_type as name, pe.entity_value as value, up.source_app, up.user_inputs, up.anonymized_inputs, pe.created_at FROM pii_entities pe JOIN user_prompts up ON pe.user_prompt_id = up.id".to_string();

    let mut conditions = Vec::new();

    if !sources.is_empty() {
        let placeholders = sources.iter().map(|_| "?").collect::<Vec<_>>().join(",");
        conditions.push(format!("up.source_app IN ({})", placeholders));
    }

    if !pii_types.is_empty() {
        let placeholders = pii_types.iter().map(|_| "?").collect::<Vec<_>>().join(",");
        conditions.push(format!("pe.entity_type IN ({})", placeholders));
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

    let mut query = sqlx::query_as::<_, models::PiiDataReportData>(&query_str);

    if !sources.is_empty() {
        for source in &sources {
            query = query.bind(source);
        }
    }

    if !pii_types.is_empty() {
        for pii_type in &pii_types {
            query = query.bind(pii_type);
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
        Err(e) => return Err(format!("Failed to fetch PII data report: {}", e)),
    };

    Ok(data)
}

#[tauri::command]
pub async fn create_report(
    state: State<'_, AppState>,
    new_report: models::NewReport,
) -> Result<models::Report, String> {
    let pool = state.db.lock().await;

    let report = match sqlx::query_as::<_, models::Report>(
        "INSERT INTO reports (user_id, report_type_id, report_title, report_description) VALUES (?, ?, ?, ?) RETURNING *",
    )
    .bind(new_report.user_id)
    .bind(new_report.report_type_id)
    .bind(new_report.report_title)
    .bind(new_report.report_description)
    .fetch_one(&*pool)
    .await
    {
        Ok(report) => report,
        Err(e) => return Err(format!("Failed to create report: {}", e)),
    };

    Ok(report)
}

pub async fn save_user_prompt_and_pii_entities(
    state: &AppState,
    user_id: i32,
    user_inputs: String,
    anonymized_inputs: String,
    source_app: String,
    device_info: String,
    user_accepted: bool,
    detections: Vec<PiiDetection>,
) -> Result<(), String> {
    let mut tx = state.db.lock().await.begin().await.map_err(|e| e.to_string())?;

    let processed_by = "distilbert-llm";

    let user_prompt_id = sqlx::query(
        "INSERT INTO user_prompts (user_id, user_inputs, anonymized_inputs, processed_by, source_app, device_info, user_accepted) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(user_id)
    .bind(&user_inputs)
    .bind(&anonymized_inputs)
    .bind(processed_by)
    .bind(&source_app)
    .bind(&device_info)
    .bind(user_accepted)
    .execute(&mut *tx)
    .await
    .map_err(|e| e.to_string())?
    .last_insert_rowid();

    for detection in detections {
        sqlx::query(
            "INSERT INTO pii_entities (user_prompt_id, entity_type, entity_value) VALUES (?, ?, ?)",
        )
        .bind(user_prompt_id)
        .bind(detection.pii_type)
        .bind(detection.original)
        .execute(&mut *tx)
        .await
        .map_err(|e| e.to_string())?;
    }

    tx.commit().await.map_err(|e| e.to_string())?;

    Ok(())
}
