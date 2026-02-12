# Backend Startup Script
# This script ensures port 4000 is free before starting the backend

Write-Host "=== CollabSpace Backend Startup ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Kill any existing Node processes
Write-Host "Step 1: Cleaning up existing Node processes..." -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2
Write-Host "  ✓ Cleanup complete" -ForegroundColor Green

# Step 2: Verify port 4000 is free
Write-Host ""
Write-Host "Step 2: Checking port 4000..." -ForegroundColor Yellow
$portInUse = netstat -ano | findstr ":4000" | findstr "LISTENING"
if ($portInUse) {
    Write-Host "  Port 4000 is still in use. Forcing cleanup..." -ForegroundColor Yellow
    $portInUse | ForEach-Object {
        $processId = ($_ -split '\s+')[-1]
        taskkill /F /PID $processId 2>&1 | Out-Null
    }
    Start-Sleep -Seconds 2
}
Write-Host "  ✓ Port 4000 is free" -ForegroundColor Green

# Step 3: Start backend server
Write-Host ""
Write-Host "Step 3: Starting backend server..." -ForegroundColor Yellow
Write-Host ""
npm run start:dev
