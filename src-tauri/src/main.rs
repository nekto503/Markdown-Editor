#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use tauri_plugin_fs::FsExt;
use tauri::Emitter;
use tauri::Manager;

/// Существующие файлы из аргументов запуска (для второго запуска при открытии файла).
fn files_from_argv(argv: Vec<String>) -> Vec<String> {
    argv.into_iter().skip(1)
        .filter(|a| !a.starts_with('-'))
        .filter(|a| std::path::Path::new(a).is_file())
        .collect()
}

#[tauri::command]
fn startup_file(app: tauri::AppHandle) -> Option<String> {
    let path = std::path::PathBuf::from(std::env::args_os().nth(1)?);
    if !path.is_file() { return None; }
    let _ = app.fs_scope().allow_file(&path);
    path.into_os_string().into_string().ok()
}

#[tauri::command]
fn trash_file(app: tauri::AppHandle, path: String) -> Result<(), String> {
    if !app.fs_scope().is_allowed(&path) { return Err("нет доступа к файлу".into()); }
    trash::delete(&path).map_err(|e| e.to_string())
}

#[tauri::command]
fn open_url(url: String) -> Result<(), String> {
    #[cfg(windows)]
    {
        std::process::Command::new("cmd")
            .args(["/C", "start", "", &url])
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(not(windows))]
    {
        std::process::Command::new("xdg-open").arg(&url).spawn().map_err(|e| e.to_string())?;
    }
    Ok(())
}

fn main() {
    tauri::Builder::default()
        // Первое плагин: если приложение уже запущено, уведомляем главное окно
        // о пути файла (из открываемого .md) и завершаем второй процесс без окна.
        .plugin(tauri_plugin_single_instance::init(|app, argv, _cwd| {
            let files = files_from_argv(argv);
            if files.is_empty() { return; }
            for f in &files {
                if let Err(e) = app.fs_scope().allow_file(std::path::Path::new(f)) {
                    eprintln!("Не удалось добавить файл в область доступа: {f}: {e}");
                }
            }
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                let _ = window.unminimize();
                let _ = window.set_focus();
                let _ = window.emit("open-file", files);
            }
        }))
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_persisted_scope::init())
        .invoke_handler(tauri::generate_handler![startup_file, trash_file, open_url])
        .run(tauri::generate_context!())
        .expect("error while running Markdown Editor");
}
