@echo off
echo 🚀 Starting ITL Documentation Hub with Docker...

REM Check if Docker is installed
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not installed. Please install Docker first.
    pause
    exit /b 1
)

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not running. Please start Docker first.
    pause
    exit /b 1
)

REM Create .env file if it doesn't exist
if not exist "api\.env" (
    echo ⚙️ Creating API configuration...
    copy "api\.env.example" "api\.env"
)

echo 🐳 Starting containers...
echo 📚 Documentation Hub (Dev): http://localhost:8000
echo 🔌 API Backend: http://localhost:3000
echo.

REM Start development environment with standardized MkDocs image
docker-compose --profile dev up

echo ✅ Development environment started!
echo 💡 To stop: docker-compose --profile dev down
pause