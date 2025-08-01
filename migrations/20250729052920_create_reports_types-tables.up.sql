CREATE TABLE IF NOT EXISTS report_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    report_type_name TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Insert predefined report types
INSERT INTO report_types (report_type_name) VALUES ('PII Report');
INSERT INTO report_types (report_type_name) VALUES ('Application Report');
INSERT INTO report_types (report_type_name) VALUES ('Detection Log Report');
