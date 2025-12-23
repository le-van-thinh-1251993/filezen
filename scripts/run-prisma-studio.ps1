# Script để chạy Prisma Studio
# Cần có DATABASE_URL để kết nối database

Write-Host "🚀 Starting Prisma Studio..." -ForegroundColor Green
Write-Host ""

# Database URL từ Neon (Pooler connection - dùng cho local)
$DATABASE_URL = "postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

# Set environment variable
$env:DATABASE_URL = $DATABASE_URL

Write-Host "✅ DATABASE_URL đã được set" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Connection String:" -ForegroundColor Yellow
Write-Host $DATABASE_URL
Write-Host ""

# Change to project directory
$projectPath = "D:\Web tools\multi-tool-online"
if (Test-Path $projectPath) {
    Set-Location $projectPath
    Write-Host "📁 Đã chuyển đến: $projectPath" -ForegroundColor Green
} else {
    Write-Host "❌ Không tìm thấy project path: $projectPath" -ForegroundColor Red
    Write-Host "💡 Hãy chạy script này từ thư mục project" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "🔧 Đang mở Prisma Studio..." -ForegroundColor Yellow
Write-Host ""
Write-Host "🌐 Prisma Studio sẽ mở tại: http://localhost:5555" -ForegroundColor Cyan
Write-Host ""
Write-Host "⚠️  Lưu ý:" -ForegroundColor Yellow
Write-Host "   - Giữ terminal này mở để Prisma Studio chạy" -ForegroundColor Yellow
Write-Host "   - Nhấn Ctrl+C để dừng Prisma Studio" -ForegroundColor Yellow
Write-Host ""

# Run Prisma Studio
try {
    npx prisma studio
} catch {
    Write-Host ""
    Write-Host "❌ Lỗi khi chạy Prisma Studio: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "💡 Troubleshooting:" -ForegroundColor Yellow
    Write-Host "   1. Kiểm tra DATABASE_URL đúng chưa" -ForegroundColor Yellow
    Write-Host "   2. Kiểm tra database có đang hoạt động không (Neon Dashboard)" -ForegroundColor Yellow
    Write-Host "   3. Kiểm tra internet connection" -ForegroundColor Yellow
    exit 1
}

