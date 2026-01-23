# Script để tự động điền giá trị vào .env.local
# Chạy: .\scripts\fill-env-local.ps1

$envContent = @'
# Database - PostgreSQL (Neon)
DATABASE_URL="postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

# Redis - Upstash
REDIS_URL="rediss://default:AbeqAAIncDE5ODJiNWM2ZGY0MGY0ZjM2OGEyMzJiMGM5YWQwNjFhNnAxNDcwMTg@funky-cub-47018.upstash.io:6379"

# S3/R2 Storage - Cloudflare R2
S3_ENDPOINT="https://8942dd7e99197bf78cdf46fade0d18d2.r2.cloudflarestorage.com"
S3_REGION="auto"
S3_BUCKET="filezen"
S3_ACCESS_KEY_ID="53067eb8cc951a366962ef599c0b25bc"
S3_SECRET_ACCESS_KEY="d541e7b3f437262c9d77dda97d4561fdef8456c08ec271fb4aa5f57de26a93d1"

# Session Secret
SESSION_SECRET="t65dIV7b4xWERcljMNiQefKLGHO3szny"

# App URLs (QUAN TRONG: phai la localhost cho local development)
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
ALLOWED_ORIGINS="http://localhost:3000"

# OCR Space API
OCR_SPACE_API_KEY="K88154587388957"

# Gmail SMTP (Optional - for password reset)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="your-email@gmail.com"
'@

# Ghi vào file .env.local
$envContent | Out-File -FilePath ".env.local" -Encoding utf8 -Force

Write-Host "========================================" -ForegroundColor Green
Write-Host "SUCCESS!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "File .env.local da duoc cap nhat voi cac gia tri tu Vercel" -ForegroundColor Yellow
Write-Host ""
Write-Host "BUOC TIEP THEO:" -ForegroundColor Cyan
Write-Host "1. Restart dev server:" -ForegroundColor White
Write-Host "   - Dung server hien tai (Ctrl+C)" -ForegroundColor Gray
Write-Host "   - Chay lai: npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Test login tai: http://localhost:3000/login" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Green






