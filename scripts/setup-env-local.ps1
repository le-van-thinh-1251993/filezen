# Script để setup .env.local từ Vercel Environment Variables
# Cách dùng: .\scripts\setup-env-local.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setup .env.local for Localhost" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Kiểm tra file .env.local
if (-not (Test-Path .env.local)) {
    Write-Host "Creating .env.local from .env.example..." -ForegroundColor Yellow
    Copy-Item .env.example .env.local
    Write-Host "✓ Created .env.local" -ForegroundColor Green
} else {
    Write-Host "✓ .env.local already exists" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Vào Vercel Dashboard:" -ForegroundColor Yellow
Write-Host "   https://vercel.com/dashboard" -ForegroundColor White
Write-Host ""
Write-Host "2. Chọn project → Settings → Environment Variables" -ForegroundColor Yellow
Write-Host ""
Write-Host "3. Copy các giá trị sau và paste vào .env.local:" -ForegroundColor Yellow
Write-Host "   - DATABASE_URL" -ForegroundColor White
Write-Host "   - REDIS_URL" -ForegroundColor White
Write-Host "   - S3_ENDPOINT" -ForegroundColor White
Write-Host "   - S3_REGION" -ForegroundColor White
Write-Host "   - S3_BUCKET" -ForegroundColor White
Write-Host "   - S3_ACCESS_KEY_ID" -ForegroundColor White
Write-Host "   - S3_SECRET_ACCESS_KEY" -ForegroundColor White
Write-Host "   - SESSION_SECRET" -ForegroundColor White
Write-Host "   - OCR_SPACE_API_KEY (optional)" -ForegroundColor White
Write-Host ""
Write-Host "4. Đảm bảo các giá trị sau cho localhost:" -ForegroundColor Yellow
Write-Host "   NEXT_PUBLIC_BASE_URL=http://localhost:3000" -ForegroundColor White
Write-Host "   ALLOWED_ORIGINS=http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "5. Sau khi điền xong, restart dev server:" -ForegroundColor Yellow
Write-Host "   npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Mở file .env.local trong editor
$editor = $env:EDITOR
if (-not $editor) {
    $editor = "notepad"
}

Write-Host "Mở file .env.local để chỉnh sửa? (Y/N): " -ForegroundColor Yellow -NoNewline
$response = Read-Host
if ($response -eq "Y" -or $response -eq "y") {
    Start-Process $editor .env.local
}






