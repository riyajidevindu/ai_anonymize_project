use tauri::{
    image::Image,
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Manager,
};
use image::GenericImageView;

use crate::monitoring::start_browser_monitoring;

const TRAY_ICON_BYTES: &[u8] = include_bytes!("../icons/logo.png");

// Helper function to create Image from PNG bytes
fn create_tray_icon() -> Result<Image<'static>, Box<dyn std::error::Error>> {
    let img = image::load_from_memory(TRAY_ICON_BYTES)?;
    let rgba = img.to_rgba8();
    let (width, height) = img.dimensions();
    Ok(Image::new_owned(rgba.into_raw(), width, height))
}

pub fn setup_tray(app: &mut tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    let show = MenuItem::with_id(app.handle(), "show", "Show", true, None::<&str>)?;
    let quit = MenuItem::with_id(app.handle(), "quit", "Quit", true, None::<&str>)?;
    let start_monitor =
        MenuItem::with_id(app.handle(), "start_monitor", "Start Monitoring", true, None::<&str>)?;
    let tray_menu = Menu::new(app.handle())?;
    tray_menu.append(&show)?;
    tray_menu.append(&quit)?;
    tray_menu.append(&start_monitor)?;

    // Create the tray icon using the helper function
    let tray_icon = create_tray_icon().map_err(|e| format!("Failed to create tray icon: {}", e))?;

    let _tray = TrayIconBuilder::new()
        .icon(tray_icon)
        .menu(&tray_menu)
        .on_menu_event(move |app, event| {
            println!("Menu event received: {:?}", event.id());
            match event.id().as_ref() {
                "quit" => {
                    println!("Quitting application...");
                    app.exit(0);
                }
                "show" => {
                    println!("Showing window...");
                    if let Some(window) = app.get_webview_window("main") {
                        let _ = window.show();
                        let _ = window.set_focus();
                        let _ = window.unminimize();
                    }
                }
                "start_monitor" => {
                    println!("Starting PII monitoring...");
                    let app_clone = app.clone();
                    tauri::async_runtime::spawn(async move {
                        let _ = start_browser_monitoring(app_clone).await;
                    });
                }
                _ => {
                    println!("Unknown menu event: {:?}", event.id());
                }
            }
        })
        .build(app.handle())?;
    Ok(())
}
