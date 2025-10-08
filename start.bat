@echo off
echo 🚀 Starting ITL Documentation Hub...

REM Check if in API directory, if so go back to root
if exist "package.json" cd ..

REM Install API dependencies if needed
if not exist "api\node_modules" (
    echo 📦 Installing API dependencies...
    cd api
    npm install
    cd ..
)

REM Create .env file if it doesn't exist
if not exist "api\.env" (
    echo ⚙️ Creating API configuration...
    copy "api\.env.example" "api\.env"
)

echo 🌐 Starting services...
echo 📚 Documentation Hub: http://localhost:8000
echo 🔌 API Backend: http://localhost:3000
echo.

REM Start API in new window
start "ITL Docs API" cmd /k "cd api && npm start"

REM Wait for API to start
timeout /t 3 /nobreak > nul

REM Start MkDocs
mkdocs serve --dev-addr=127.0.0.1:8000