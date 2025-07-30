use serde::{Deserialize, Serialize};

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
}
