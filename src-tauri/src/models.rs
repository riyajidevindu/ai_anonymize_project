use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, sqlx::FromRow)]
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
    pub pii_types: Vec<String>,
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
