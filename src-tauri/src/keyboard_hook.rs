use std::ptr::null_mut;
use winapi::shared::minwindef::{LPARAM, LRESULT, WPARAM};
use winapi::um::winuser::{
    SetWindowsHookExW, UnhookWindowsHookEx, CallNextHookEx, KBDLLHOOKSTRUCT, WH_KEYBOARD_LL,
    WM_KEYDOWN,
};

static mut HOOK: Option<winapi::shared::windef::HHOOK> = None;

pub fn set_keyboard_hook() {
    unsafe {
        let hook = SetWindowsHookExW(WH_KEYBOARD_LL, Some(keyboard_proc), null_mut(), 0);
        if !hook.is_null() {
            HOOK = Some(hook);
        }
    }
}

pub fn unset_keyboard_hook() {
    unsafe {
        if let Some(hook) = HOOK {
            UnhookWindowsHookEx(hook);
            HOOK = None;
        }
    }
}

extern "system" fn keyboard_proc(n_code: i32, w_param: WPARAM, l_param: LPARAM) -> LRESULT {
    if n_code >= 0 {
        if w_param as u32 == WM_KEYDOWN {
            let kbd_struct = unsafe { *(l_param as *const KBDLLHOOKSTRUCT) };
            let _key_code = kbd_struct.vkCode;
            //println!("Key pressed: {}", key_code);
        }
    }
    unsafe { CallNextHookEx(HOOK.unwrap_or(null_mut()), n_code, w_param, l_param) }
}
