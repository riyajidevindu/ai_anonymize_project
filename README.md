# Tauri + React + Typescript

This template should help get you started developing with Tauri, React and Typescript in Vite.

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)

# PII Data Monitor Desktop Application

A cross-platform desktop dashboard for monitoring and analyzing GenAI and PII (Personally Identifiable Information) data, built using Tauri (Rust backend), React (frontend), TypeScript, and Material UI.

## 🛠 Recommended IDE Setup

- **Visual Studio Code**: Easy project management and extensions.
- **Tauri VS Code Extension**: Simplifies Tauri workflow.
- **rust-analyzer**: Smart Rust code assistance and auto-completion.

## ⚡ Prerequisites

Before you begin, ensure your machine has:

- **Rust**  
  Download and install from [rust-lang.org/tools/install](https://www.rust-lang.org/tools/install)  
  Verify with:


- **Node.js & npm**  
Download from [nodejs.org](https://nodejs.org/)

- **Visual Studio Code**  
Download from [code.visualstudio.com](https://code.visualstudio.com/)

- **Windows-Only: Visual Studio C++ Build Tools**  
Required for compiling Rust. Install via Visual Studio installer.

- **CMake**  
Needed for some Rust crates.  
Installer: [cmake.org/download](https://cmake.org/download/)  
Ensure `cmake` is on your system PATH.

## 🚀 Getting Started

### 1. Clone the Repository

git clone https://github.com/Sahaswari/PII_Data_Monitor_Desktop_Application.git

cd PII_Data_Monitor_Desktop_Application

2. Install JavaScript Dependencies

npm install

**Note for Existing Developers:** If you have pulled recent changes from GitHub, you should run `npm install` again to ensure you have all the latest packages.

3. Install Material UI and Related Packages

npm install @mui/material @mui/icons-material @emotion/react @emotion/styled

4. Install Toolpad Core

npm install @toolpad/core

If you see warnings about deprecated @mui/toolpad-core, install and use only @toolpad/core.

5. Run the Application in Development Mode

npm run tauri dev

This starts both the React frontend and native Tauri backend with live reload.

# .gitignore Information
A .gitignore file is included in the repository to keep your version control clean and secure. It excludes:

Node and React dependencies/builds (node_modules/, dist/, build/)

Rust build outputs (src-tauri/target/, src-tauri/.cargo/, src-tauri/bundle/, src-tauri/Cargo.lock)

IDE/editor configs (.vscode/, .idea/)

OS/system junk (.DS_Store, Thumbs.db)

Log/temp/test output (*.log, *.tmp)

You do not need to install anything for .gitignore. It is maintained automatically. Add new rules if you introduce tools that generate local-only files.

Additional Setup and Recommendations
Database:
SQLite is used on the backend for user/auth data. No extra DB server needed for local/desktop dev.

Authentication:
