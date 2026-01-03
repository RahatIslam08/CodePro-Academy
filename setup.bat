@echo off
echo ========================================
echo    Codepro Academy - Setup Script
echo ========================================
echo.

echo 🚀 Starting installation process...
echo.

echo 📦 Installing root dependencies...
call npm install

echo.
echo 🔧 Installing backend dependencies...
cd backend
call npm install
cd ..

echo.
echo 🎨 Installing frontend dependencies...
cd frontend
call npm install
cd ..

echo.
echo 📝 Setting up environment files...
echo.
echo ⚠️  IMPORTANT: Please copy the environment files:
echo    - Copy backend/env.example to backend/.env
echo    - Copy frontend/env.example to frontend/.env
echo.
echo 🔑 Update the MongoDB connection string in backend/.env
echo 🌐 Update the API URL in frontend/.env if needed
echo.

echo ✅ Installation completed!
echo.
echo 🚀 To start the application:
echo    npm run dev
echo.
echo 📚 Backend will run on: http://localhost:5000
echo 🌐 Frontend will run on: http://localhost:3000
echo.
echo ========================================
pause
