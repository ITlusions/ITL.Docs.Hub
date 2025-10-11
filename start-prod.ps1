#!/usr/bin/env pwsh

Write-Host "🏭 Starting ITL Documentation Hub in Production Mode..." -ForegroundColor Green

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

Write-Host "🐳 Starting production containers..." -ForegroundColor Green
Write-Host "📚 Documentation Hub (Prod): http://localhost:8080" -ForegroundColor Cyan
Write-Host "🔌 API Backend: http://localhost:3000" -ForegroundColor Cyan

# Start production environment with standardized MkDocs image
docker-compose --profile prod up

Write-Host "✅ Production environment started!" -ForegroundColor Green
Write-Host "💡 To stop: docker-compose --profile prod down" -ForegroundColor Yellow