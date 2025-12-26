# Add Replicate API Token to .env.local
$token = "r8_cFnpGf3OkEFVba0SZVsXMJvibx4wqWv0Gcrdj"
$envFile = ".env.local"

Write-Host "Adding REPLICATE_API_TOKEN to .env.local..." -ForegroundColor Yellow

if (Test-Path $envFile) {
    $content = Get-Content $envFile -Raw
    if ($content -match "REPLICATE_API_TOKEN") {
        Write-Host "REPLICATE_API_TOKEN already exists, updating..." -ForegroundColor Yellow
        $lines = Get-Content $envFile | Where-Object { $_ -notmatch "REPLICATE_API_TOKEN" }
        $lines | Set-Content $envFile
    }
} else {
    Write-Host "Creating .env.local..." -ForegroundColor Yellow
    "" | Out-File -FilePath $envFile -Encoding utf8
}

Add-Content -Path $envFile -Value "# Replicate API Token"
Add-Content -Path $envFile -Value "REPLICATE_API_TOKEN=$token"

Write-Host "Added successfully!" -ForegroundColor Green

