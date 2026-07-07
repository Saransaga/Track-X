# Reads credentials from .env.local and sets them as Firebase secrets
# Run from the Track_X directory: .\scripts\set-firebase-secrets.ps1

$envFile = Join-Path $PSScriptRoot ".." ".env.local"
$envContent = Get-Content $envFile -Raw
$envVars = @{}
foreach ($line in ($envContent -split "`n")) {
    $line = $line.Trim()
    if ($line -match '^([A-Z_]+)=(.+)$') {
        $envVars[$Matches[1]] = $Matches[2].Trim()
    }
}

Write-Host "Setting Firebase secrets from .env.local..." -ForegroundColor Cyan

foreach ($key in @('DEEPSEEK_API_KEY', 'GOOGLE_SHEET_ID', 'GOOGLE_SERVICE_ACCOUNT_JSON')) {
    if (-not $envVars.ContainsKey($key)) {
        Write-Warning "Key $key not found in .env.local — skipping"
        continue
    }
    $tmpFile = Join-Path $env:TEMP "firebase_secret_$key.txt"
    $envVars[$key] | Out-File -FilePath $tmpFile -Encoding utf8 -NoNewline
    Write-Host "Setting $key..." -ForegroundColor Gray
    & firebase functions:secrets:set $key --data-file=$tmpFile
    Remove-Item $tmpFile -Force -ErrorAction SilentlyContinue
}

Write-Host "`nAll secrets set. Run: firebase deploy" -ForegroundColor Green
