Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    Codepro Academy - Setup Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "🚀 Starting installation process..." -ForegroundColor Green
Write-Host ""

Write-Host "📦 Installing root dependencies..." -ForegroundColor Yellow
npm install

Write-Host ""
Write-Host "🔧 Installing backend dependencies..." -ForegroundColor Yellow
Set-Location backend
npm install
Set-Location ..

Write-Host ""
Write-Host "🎨 Installing frontend dependencies..." -ForegroundColor Yellow
Set-Location frontend
npm install
Set-Location ..

Write-Host ""
Write-Host "📝 Setting up environment files..." -ForegroundColor Yellow
Write-Host ""

Write-Host "⚠️  IMPORTANT: Please copy the environment files:" -ForegroundColor Red
Write-Host "   - Copy backend/env.example to backend/.env" -ForegroundColor White
Write-Host "   - Copy frontend/env.example to frontend/.env" -ForegroundColor White
Write-Host ""

Write-Host "🔑 Update the MongoDB connection string in backend/.env" -ForegroundColor White
Write-Host "🌐 Update the API URL in frontend/.env if needed" -ForegroundColor White
Write-Host ""

Write-Host "✅ Installation completed!" -ForegroundColor Green
Write-Host ""

Write-Host "🚀 To start the application:" -ForegroundColor Cyan
Write-Host "   npm run dev" -ForegroundColor White
Write-Host ""

Write-Host "📚 Backend will run on: http://localhost:5000" -ForegroundColor White
Write-Host "🌐 Frontend will run on: http://localhost:3000" -ForegroundColor White
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Read-Host "Press Enter to continue"
