CREATE TABLE IF NOT EXISTS pii_entities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_prompt_id INTEGER NOT NULL,
    entity_type TEXT NOT NULL,
    entity_value TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_prompt_id) REFERENCES user_prompts (id) ON DELETE CASCADE
);
