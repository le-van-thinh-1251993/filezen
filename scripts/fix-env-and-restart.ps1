# Script để fix .env.local và restart server
# Chạy: .\scripts\fix-env-and-restart.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "FIX .env.local va Restart Server" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Chuyển đến thư mục project
$projectPath = "D:\test web\multitool"
if (Test-Path $projectPath) {
    Set-Location $projectPath
    Write-Host "✓ Đã chuyển đến: $projectPath" -ForegroundColor Green
} else {
    Write-Host "✗ Không tìm thấy thư mục project: $projectPath" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "1. Kiểm tra file .env.local..." -ForegroundColor Yellow
if (Test-Path .env.local) {
    Write-Host "   ✓ File .env.local tồn tại" -ForegroundColor Green
    $hasDbUrl = Get-Content .env.local | Where-Object { $_ -match '^DATABASE_URL=' }
    if ($hasDbUrl) {
        Write-Host "   ✓ Có DATABASE_URL" -ForegroundColor Green
    } else {
        Write-Host "   ✗ Không có DATABASE_URL trong file!" -ForegroundColor Red
    }
} else {
    Write-Host "   ✗ File .env.local KHÔNG tồn tại!" -ForegroundColor Red
    Write-Host "   Tạo file .env.local..." -ForegroundColor Yellow
    
    $envContent = @'
DATABASE_URL="postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
REDIS_URL="rediss://default:AbeqAAIncDE5ODJiNWM2ZGY0MGY0ZjM2OGEyMzJiMGM5YWQwNjFhNnAxNDcwMTg@funky-cub-47018.upstash.io:6379"
S3_ENDPOINT="https://8942dd7e99197bf78cdf46fade0d18d2.r2.cloudflarestorage.com"
S3_REGION="auto"
S3_BUCKET="filezen"
S3_ACCESS_KEY_ID="53067eb8cc951a366962ef599c0b25bc"
S3_SECRET_ACCESS_KEY="d541e7b3f437262c9d77dda97d4561fdef8456c08ec271fb4aa5f57de26a93d1"
SESSION_SECRET="t65dIV7b4xWERcljMNiQefKLGHO3szny"
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
ALLOWED_ORIGINS="http://localhost:3000"
OCR_SPACE_API_KEY="K88154587388957"
'@
    $envContent | Out-File -FilePath ".env.local" -Encoding utf8 -Force
    Write-Host "   ✓ Đã tạo file .env.local" -ForegroundColor Green
}

Write-Host ""
Write-Host "2. Xóa cache .next..." -ForegroundColor Yellow
if (Test-Path .next) {
    Remove-Item -Recurse -Force .next
    Write-Host "   ✓ Đã xóa cache .next" -ForegroundColor Green
} else {
    Write-Host "   ℹ Không có cache .next" -ForegroundColor Gray
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "HOÀN TẤT!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "BƯỚC TIẾP THEO:" -ForegroundColor Yellow
Write-Host "1. Dừng server hiện tại (nếu đang chạy): Ctrl+C" -ForegroundColor White
Write-Host "2. Chạy lại server:" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor Cyan
Write-Host "3. Đợi server khởi động xong (thấy 'Ready' hoặc 'Local: http://localhost:3000')" -ForegroundColor White
Write-Host "4. Test login tại: http://localhost:3000/login" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan






