#!/usr/bin/env pwsh

param(
    [switch]$Dev,
    [switch]$Prod,
    [switch]$Stop,
    [switch]$Build,
    [switch]$Clean
)

$ErrorActionPreference = "Stop"

function Show-Help {
    Write-Host "ITL Documentation Hub - Docker Management" -ForegroundColor Green
    Write-Host ""
    Write-Host "Usage:" -ForegroundColor Yellow
    Write-Host "  .\docker.ps1 -Dev          Start development environment"
    Write-Host "  .\docker.ps1 -Prod         Start production environment"
    Write-Host "  .\docker.ps1 -Stop         Stop all containers"
    Write-Host "  .\docker.ps1 -Build        Rebuild images"
    Write-Host "  .\docker.ps1 -Clean        Stop and remove all containers/images"
    Write-Host ""
    Write-Host "Examples:" -ForegroundColor Cyan
    Write-Host "  .\docker.ps1 -Dev          # Start dev server with live reload"
    Write-Host "  .\docker.ps1 -Prod         # Start production server"
    Write-Host "  .\docker.ps1 -Stop         # Stop all services"
}

function Test-Docker {
    if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
        Write-Host "❌ Docker is not installed. Please install Docker first." -ForegroundColor Red
        exit 1
    }
    
    try {
        docker info | Out-Null
    } catch {
        Write-Host "❌ Docker is not running. Please start Docker first." -ForegroundColor Red
        exit 1
    }
}

if ($Dev) {
    Test-Docker
    Write-Host "🚀 Starting development environment..." -ForegroundColor Green
    Write-Host "📚 Documentation: http://localhost:8000" -ForegroundColor Cyan
    Write-Host "🔌 API: http://localhost:3000" -ForegroundColor Cyan
    docker-compose --profile dev up
}
elseif ($Prod) {
    Test-Docker
    Write-Host "🏭 Starting production environment..." -ForegroundColor Green
    Write-Host "📚 Documentation: http://localhost:8080" -ForegroundColor Cyan
    Write-Host "🔌 API: http://localhost:3000" -ForegroundColor Cyan
    docker-compose --profile prod up
}
elseif ($Stop) {
    Write-Host "🛑 Stopping all containers..." -ForegroundColor Yellow
    docker-compose --profile dev --profile prod down
    Write-Host "✅ All containers stopped." -ForegroundColor Green
}
elseif ($Build) {
    Test-Docker
    Write-Host "🔨 Rebuilding images..." -ForegroundColor Yellow
    docker-compose --profile dev --profile prod build --no-cache
    Write-Host "✅ Images rebuilt." -ForegroundColor Green
}
elseif ($Clean) {
    Write-Host "🧹 Cleaning up containers and images..." -ForegroundColor Red
    docker-compose --profile dev --profile prod down --rmi all --volumes --remove-orphans
    Write-Host "✅ Cleanup complete." -ForegroundColor Green
}
else {
    Show-Help
}