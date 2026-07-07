# Run this in your own terminal (not via Claude Code)
# It prompts you for each secret value and sets them on Vercel

Set-Location (Split-Path $PSScriptRoot)

$secrets = @('DEEPSEEK_API_KEY', 'GOOGLE_SHEET_ID', 'GOOGLE_SERVICE_ACCOUNT_JSON')
$envs = @('production', 'preview', 'development')

foreach ($secret in $secrets) {
    Write-Host ""
    Write-Host "=== $secret ===" -ForegroundColor Cyan
    Write-Host "Paste the value from your .env.local (input is hidden):" -ForegroundColor Gray
    $value = Read-Host -AsSecureString
    $plain = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto(
        [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($value)
    )
    foreach ($e in $envs) {
        Write-Host "  Adding to $e..." -ForegroundColor Gray
        $plain | vercel env add $secret $e
    }
}

Write-Host ""
Write-Host "All secrets added. Running production deploy..." -ForegroundColor Green
vercel --prod
