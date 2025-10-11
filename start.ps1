#!/usr/bin/env pwsh

Write-Host "🚀 Starting ITL Documentation Hub with Docker..." -ForegroundColor Green

# Check if Docker is installed
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Docker is not installed. Please install Docker first." -ForegroundColor Red
    exit 1
}

# Check if Docker is running
try {
    docker info | Out-Null
} catch {
    Write-Host "❌ Docker is not running. Please start Docker first." -ForegroundColor Red
    exit 1
}

# Create .env file if it doesn't exist
if (-not (Test-Path "api/.env")) {
    Write-Host "⚙️ Creating API configuration..." -ForegroundColor Yellow
    Copy-Item "api/.env.example" "api/.env"
}

Write-Host "🐳 Starting containers..." -ForegroundColor Green
Write-Host "📚 Documentation Hub (Dev): http://localhost:8000" -ForegroundColor Cyan
Write-Host "🔌 API Backend: http://localhost:3000" -ForegroundColor Cyan

# Start development environment with standardized MkDocs image
docker-compose --profile dev up

Write-Host "✅ Development environment started!" -ForegroundColor Green
Write-Host "💡 To stop: docker-compose --profile dev down" -ForegroundColor Yellow