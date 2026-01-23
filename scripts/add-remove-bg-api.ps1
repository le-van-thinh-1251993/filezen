# Script to add REMOVE_BG_API_KEY to .env.local
# Usage: .\scripts\add-remove-bg-api.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "ADD REMOVE.BG API KEY" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$envFile = ".env.local"

# Check if .env.local exists
if (-not (Test-Path $envFile)) {
    Write-Host "Creating .env.local file..." -ForegroundColor Yellow
    New-Item -Path $envFile -ItemType File -Force | Out-Null
}

# Read current content
$content = Get-Content $envFile -Raw -ErrorAction SilentlyContinue

# Check if REMOVE_BG_API_KEY already exists
if ($content -match "REMOVE_BG_API_KEY\s*=") {
    Write-Host "⚠️  REMOVE_BG_API_KEY already exists in .env.local" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Current value:" -ForegroundColor Cyan
    Get-Content $envFile | Select-String -Pattern "REMOVE_BG_API_KEY"
    Write-Host ""
    $update = Read-Host "Do you want to update it? (y/n)"
    if ($update -ne "y" -and $update -ne "Y") {
        Write-Host "Cancelled." -ForegroundColor Gray
        exit
    }
    
    # Remove old line
    $lines = Get-Content $envFile | Where-Object { $_ -notmatch "REMOVE_BG_API_KEY\s*=" }
    $lines | Set-Content $envFile
}

# Get API key from user
Write-Host "Enter your Remove.bg API Key:" -ForegroundColor Yellow
Write-Host "(Get it from: https://www.remove.bg/api)" -ForegroundColor Gray
Write-Host ""
$apiKey = Read-Host "API Key"

if ([string]::IsNullOrWhiteSpace($apiKey)) {
    Write-Host "✗ API key cannot be empty!" -ForegroundColor Red
    exit 1
}

# Add to .env.local
Write-Host ""
Write-Host "Adding REMOVE_BG_API_KEY to .env.local..." -ForegroundColor Yellow

# Add newline if file doesn't end with one
if ($content -and -not $content.EndsWith("`n") -and -not $content.EndsWith("`r`n")) {
    Add-Content -Path $envFile -Value ""
}

Add-Content -Path $envFile -Value "# Remove.bg API Key"
Add-Content -Path $envFile -Value "REMOVE_BG_API_KEY=`"$apiKey`""

Write-Host "✓ Added successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "NEXT STEPS:" -ForegroundColor Yellow
Write-Host "1. Restart dev server (Ctrl+C then npm run dev)" -ForegroundColor White
Write-Host "2. Test tool at: /tools/image/remove-background" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan






