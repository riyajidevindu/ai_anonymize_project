-- Insert predefined report types if they don't exist
INSERT INTO report_types (report_type_name)
SELECT 'PII Report'
WHERE NOT EXISTS (SELECT 1 FROM report_types WHERE report_type_name = 'PII Report');

INSERT INTO report_types (report_type_name)
SELECT 'Application Report'
WHERE NOT EXISTS (SELECT 1 FROM report_types WHERE report_type_name = 'Application Report');

INSERT INTO report_types (report_type_name)
SELECT 'Detection Logs Report'
WHERE NOT EXISTS (SELECT 1 FROM report_types WHERE report_type_name = 'Detection Logs Report');
