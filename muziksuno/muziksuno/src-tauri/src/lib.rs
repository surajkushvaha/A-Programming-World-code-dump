// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
mod file1;
mod file2;

#[tauri::command]
fn greet(name: &str) -> String {
    let msg = file2::function2(); // Calls function2 -> function1
    print!("Hello, {}! You've been greeted from Rust!", name);
    format!("Hello, {}! You've been greeted from Rust! {}", name, msg)
}

#[tauri::command]
fn function3(name: &str) -> String {
    let msg = file2::function2(); // Calls function2 -> function1
    format!("{} okkk!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![greet])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
