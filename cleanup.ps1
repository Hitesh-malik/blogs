# Cleanup script for Next.js on Windows/OneDrive
Write-Host "Cleaning Next.js build cache..." -ForegroundColor Yellow

# Stop any running Node processes
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 1

# Remove .next folder
if (Test-Path .next) {
    Write-Host "Removing .next folder..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
    Write-Host "✓ .next folder removed" -ForegroundColor Green
} else {
    Write-Host "✓ .next folder not found" -ForegroundColor Green
}

# Remove other cache folders
$cacheFolders = @(".next", "node_modules/.cache")

foreach ($folder in $cacheFolders) {
    if (Test-Path $folder) {
        Write-Host "Removing $folder..." -ForegroundColor Yellow
        Remove-Item -Recurse -Force $folder -ErrorAction SilentlyContinue
        Write-Host "✓ $folder removed" -ForegroundColor Green
    }
}

Write-Host "`nCleanup complete! You can now run: npm run dev" -ForegroundColor Green
