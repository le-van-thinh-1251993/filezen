# Script để test API thủ công
# Chạy: .\scripts\test-api-manual.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "TEST API MANUAL" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Test 1: Upload API
Write-Host "1. Test Upload API..." -ForegroundColor Yellow
$uploadResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/uploads" `
  -Method POST `
  -ContentType "application/json" `
  -Body '{"mime":"application/pdf","size":1024}' `
  -ErrorAction SilentlyContinue

if ($uploadResponse) {
    Write-Host "   ✓ Upload API OK" -ForegroundColor Green
    Write-Host "   FileId: $($uploadResponse.data.fileId)" -ForegroundColor Gray
    $fileId = $uploadResponse.data.fileId
    
    # Test 2: Create Job API
    Write-Host "`n2. Test Create Job API..." -ForegroundColor Yellow
    $jobBody = @{
        fileId = $fileId
        tool = "pdf-merge"
        params = @{}
    } | ConvertTo-Json
    
    $jobResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/jobs" `
      -Method POST `
      -ContentType "application/json" `
      -Body $jobBody `
      -ErrorAction SilentlyContinue
    
    if ($jobResponse) {
        Write-Host "   ✓ Create Job API OK" -ForegroundColor Green
        Write-Host "   JobId: $($jobResponse.data.jobId)" -ForegroundColor Gray
    } else {
        Write-Host "   ✗ Create Job API FAILED" -ForegroundColor Red
    }
} else {
    Write-Host "   ✗ Upload API FAILED" -ForegroundColor Red
    Write-Host "   Kiem tra:" -ForegroundColor Yellow
    Write-Host "   - Server co dang chay khong? (npm run dev)" -ForegroundColor Gray
    Write-Host "   - .env.local co S3 config khong?" -ForegroundColor Gray
}

Write-Host "`n3. Kiem tra database..." -ForegroundColor Yellow
npx tsx scripts/check-files-and-jobs.ts

Write-Host "`n========================================" -ForegroundColor Cyan






