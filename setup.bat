@echo off
echo 🌾 Setting up AgriVisor - Agricultural Advisor Platform
echo ==================================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ first.
    pause
    exit /b 1
)

echo ✅ Node.js detected
node --version

REM Setup Backend
echo.
echo 🔧 Setting up Backend...
cd backend

REM Install dependencies
echo 📦 Installing backend dependencies...
call npm install

REM Create .env file if it doesn't exist
if not exist .env (
    echo 📝 Creating .env file from template...
    copy env.example .env
    echo ⚠️  Please update backend/.env with your configuration
)

cd ..

REM Setup Frontend
echo.
echo 🔧 Setting up Frontend...
cd frontend

REM Install dependencies
echo 📦 Installing frontend dependencies...
call npm install

REM Create .env.local file if it doesn't exist
if not exist .env.local (
    echo 📝 Creating .env.local file from template...
    copy env.local.example .env.local
    echo ⚠️  Please update frontend/.env.local with your configuration
)

cd ..

echo.
echo 🎉 Setup completed successfully!
echo.
echo 📋 Next steps:
echo 1. Update backend/.env with your MongoDB URI and API keys
echo 2. Update frontend/.env.local with your backend URL
echo 3. Start the backend: cd backend ^&^& npm run dev
echo 4. Start the frontend: cd frontend ^&^& npm run dev
echo.
echo 🌐 Access the application at: http://localhost:3000
echo 🔗 Backend API at: http://localhost:3001
echo.
echo 📚 For deployment instructions, see README.md
pause
