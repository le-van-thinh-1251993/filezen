# Setup Neon PostgreSQL - Migration Script
# Chạy script này sau khi database đã được resume trong Neon Dashboard

Write-Host "🚀 Setup Neon PostgreSQL Migration" -ForegroundColor Green
Write-Host ""

# Connection string
$DATABASE_URL = "postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

Write-Host "📋 Connection String:" -ForegroundColor Yellow
Write-Host $DATABASE_URL
Write-Host ""

# Set environment variable
$env:DATABASE_URL = $DATABASE_URL

Write-Host "✅ DATABASE_URL đã được set" -ForegroundColor Green
Write-Host ""

# Change to project directory
$projectPath = "d:\test web\multitool"
if (Test-Path $projectPath) {
    Set-Location $projectPath
    Write-Host "📁 Đã chuyển đến: $projectPath" -ForegroundColor Green
} else {
    Write-Host "❌ Không tìm thấy project path: $projectPath" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "🔄 Đang chạy Prisma migrations..." -ForegroundColor Yellow
Write-Host ""

# Run migration
try {
    npx prisma migrate deploy
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "✅ Migration thành công!" -ForegroundColor Green
    } else {
        Write-Host ""
        Write-Host "❌ Migration thất bại. Kiểm tra lỗi ở trên." -ForegroundColor Red
        Write-Host ""
        Write-Host "💡 Nếu lỗi 'Can't reach database server':" -ForegroundColor Yellow
        Write-Host "   1. Vào Neon Dashboard: https://console.neon.tech"
        Write-Host "   2. Tìm project của bạn"
        Write-Host "   3. Nếu database bị 'Suspended' → Click 'Resume'"
        Write-Host "   4. Đợi vài giây rồi chạy lại script này"
        exit 1
    }
} catch {
    Write-Host ""
    Write-Host "❌ Lỗi khi chạy migration: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "🔧 Đang generate Prisma Client..." -ForegroundColor Yellow
Write-Host ""

# Generate Prisma Client
try {
    npx prisma generate
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "✅ Prisma Client đã được generate!" -ForegroundColor Green
    } else {
        Write-Host ""
        Write-Host "⚠️ Generate Prisma Client có lỗi, nhưng migration đã thành công." -ForegroundColor Yellow
    }
} catch {
    Write-Host ""
    Write-Host "⚠️ Lỗi khi generate Prisma Client: $_" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 Setup hoàn tất!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Bước tiếp theo:" -ForegroundColor Cyan
Write-Host "   1. Verify database: npx prisma studio"
Write-Host "   2. Add DATABASE_URL vào Vercel/Railway env vars"
Write-Host ""







