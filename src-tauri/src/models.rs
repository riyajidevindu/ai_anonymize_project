use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, sqlx::FromRow, Clone)]
pub struct PiiEntity {
    pub id: i64,
    pub user_prompt_id: i64,
    pub entity_type: String,
    pub entity_value: String,
    pub created_at: String,
}

#[derive(Debug, Serialize, Deserialize, sqlx::FromRow)]
pub struct UserPrompt {
    pub id: i64,
    pub user_id: i64,
    pub user_inputs: String,
    pub anonymized_inputs: Option<String>,
    pub processed_by: Option<String>,
    pub source_app: String,
    pub device_info: Option<String>,
    pub user_accepted: bool,
    pub created_at: String,
    #[serde(default)]
    #[sqlx(skip)]
    pub pii_entities: Vec<PiiEntity>,
}

#[derive(Debug, Serialize, Deserialize, sqlx::FromRow)]
pub struct PiiDetectionLog {
    pub id: i64,
    pub pii_type: String,
    pub content: String,
    pub url: String,
    pub timestamp: String,
    pub severity: String,
}

#[derive(Debug, Serialize, Deserialize, sqlx::FromRow)]
pub struct DashboardStats {
    pub total_prompts: i64,
    pub accepted: i64,
    pub rejected: i64,
}

#[derive(Debug, Serialize, Deserialize, sqlx::FromRow)]
pub struct PiiAnalyticsData {
    pub name: String,
    pub value: i64,
}

#[derive(Debug, Serialize, Deserialize, sqlx::FromRow)]
pub struct AppComparisonData {
    pub name: String,
    pub value: i64,
}

#[derive(Debug, Serialize, Deserialize, sqlx::FromRow)]
pub struct PiiDataReportData {
    pub name: String,
    pub value: String,
    pub source_app: String,
    pub user_inputs: String,
    pub anonymized_inputs: Option<String>,
    pub created_at: String,
}

#[derive(sqlx::FromRow, Serialize, Deserialize, Clone)]
pub struct User {
    pub id: i32,
    pub username: String,
    pub email: String,
    pub password_hash: String,
}

#[derive(Serialize, Clone)]
pub struct UserFrontend {
    pub id: i32,
    pub username: String,
    pub email: String,
}

#[derive(Debug, Serialize, Deserialize, sqlx::FromRow, Clone)]
pub struct Report {
    pub id: i64,
    pub user_id: i64,
    pub report_type_id: i64,
    pub report_title: String,
    pub report_description: String,
    pub created_at: String,
}

#[derive(Debug, Deserialize)]
pub struct NewReport {
    pub user_id: i64,
    pub report_type_id: i64,
    pub report_title: String,
    pub report_description: String,
}
