#!/bin/bash

# Exit immediately if a command exits with a non-zero status.
set -e

# Build the frontend
echo "Building the frontend..."
npm run build

# Build the Tauri application
echo "Building the Tauri application..."
npm run tauri:build

# Build the PII server
echo "Building the PII server..."
cargo build --bin pii-server --release

echo "Build complete."
