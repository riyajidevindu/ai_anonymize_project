use pii_data_monitor_desktop_application_lib::{redact_with_detections};
use pii_data_monitor_desktop_application_lib::pii_service::PiiDetection;

#[test]
fn redact_spaced_email_and_id() {
    let text = "My name is Sahswari Senanayaka and my email address is sahaswari@gmail.com. My university registration number is EG/2020/4185. I want to write email to the my supervisor about our project progress.".to_string();
    let detections = vec![
        PiiDetection { original: "Sahswari Senanayaka".to_string(), suggestion: "[REDACTED Name]".to_string(), pii_type: "Name".to_string() },
        PiiDetection { original: "sahaswari @ gmail. com".to_string(), suggestion: "[REDACTED Email]".to_string(), pii_type: "Email".to_string() },
        PiiDetection { original: "EG / 2020 / 4185".to_string(), suggestion: "[REDACTED ID]".to_string(), pii_type: "ID".to_string() },
    ];

    let redacted = redact_with_detections(text, &detections);
    assert!(redacted.contains("[REDACTED Name]"));
    assert!(redacted.contains("[REDACTED Email]"));
    assert!(redacted.contains("[REDACTED ID]"));
    assert!(!redacted.contains("sahaswari@gmail.com"));
    assert!(!redacted.contains("EG/2020/4185"));
}
