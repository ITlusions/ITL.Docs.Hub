#!/usr/bin/env pwsh

Write-Host "🚀 Starting ITL Documentation Hub..." -ForegroundColor Green

# Check if Node.js is installed
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js is not installed. Please install Node.js first." -ForegroundColor Red
    exit 1
}

# Check if Python is installed
if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Python is not installed. Please install Python first." -ForegroundColor Red
    exit 1
}

# Install API dependencies if needed
if (-not (Test-Path "api/node_modules")) {
    Write-Host "📦 Installing API dependencies..." -ForegroundColor Yellow
    Set-Location api
    npm install
    Set-Location ..
}

# Install MkDocs dependencies if needed
if (-not (Test-Path "venv")) {
    Write-Host "📦 Installing MkDocs dependencies..." -ForegroundColor Yellow
    python -m venv venv
    if ($IsWindows) {
        .\venv\Scripts\Activate.ps1
    } else {
        source venv/bin/activate
    }
    pip install -r requirements.txt
}

# Create .env file if it doesn't exist
if (-not (Test-Path "api/.env")) {
    Write-Host "⚙️ Creating API configuration..." -ForegroundColor Yellow
    Copy-Item "api/.env.example" "api/.env"
}

Write-Host "🌐 Starting services..." -ForegroundColor Green
Write-Host "📚 Documentation Hub: http://localhost:8000" -ForegroundColor Cyan
Write-Host "🔌 API Backend: http://localhost:3000" -ForegroundColor Cyan

# Start API in background
Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd api; npm start" -WindowStyle Minimized

# Wait a moment for API to start
Start-Sleep -Seconds 3

# Start MkDocs
if ($IsWindows) {
    .\venv\Scripts\Activate.ps1
} else {
    source venv/bin/activate
}

mkdocs serve --dev-addr=127.0.0.1:8000