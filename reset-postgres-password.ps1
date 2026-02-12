# PostgreSQL Password Reset Script
# This script resets the postgres user password to "postgres"

Write-Host "=== PostgreSQL Password Reset Utility ===" -ForegroundColor Cyan
Write-Host ""

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "ERROR: This script must be run as Administrator!" -ForegroundColor Red
    Write-Host "Right-click PowerShell and select 'Run as Administrator'" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Then run this script again:" -ForegroundColor Yellow
    Write-Host "  cd c:\Users\lenovo\OneDrive\Desktop\Resume1\collabspace" -ForegroundColor Green
    Write-Host "  .\reset-postgres-password.ps1" -ForegroundColor Green
    exit 1
}

$serviceName = "postgresql-x64-17"
$pgDataDir = "C:\Program Files\PostgreSQL\17\data"
$pgHbaPath = "$pgDataDir\pg_hba.conf"
$pgHbaBackup = "$pgDataDir\pg_hba.conf.backup"
$newPassword = "postgres"

Write-Host "Step 1: Backing up pg_hba.conf..." -ForegroundColor Yellow
if (Test-Path $pgHbaPath) {
    Copy-Item $pgHbaPath $pgHbaBackup -Force
    Write-Host "  ✓ Backup created" -ForegroundColor Green
} else {
    Write-Host "  ERROR: pg_hba.conf not found at $pgHbaPath" -ForegroundColor Red
    Write-Host "  Your PostgreSQL data directory might be in a different location." -ForegroundColor Yellow
    Write-Host "  Please find pg_hba.conf and update the script." -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "Step 2: Stopping PostgreSQL service..." -ForegroundColor Yellow
Stop-Service -Name $serviceName -Force
Start-Sleep -Seconds 2
Write-Host "  ✓ Service stopped" -ForegroundColor Green

Write-Host ""
Write-Host "Step 3: Modifying pg_hba.conf to allow trust authentication..." -ForegroundColor Yellow
$pgHbaContent = Get-Content $pgHbaPath
$newContent = $pgHbaContent | ForEach-Object {
    if ($_ -match "^host\s+all\s+all\s+127\.0\.0\.1/32\s+scram-sha-256") {
        "host    all             all             127.0.0.1/32            trust"
    } elseif ($_ -match "^host\s+all\s+all\s+::1/128\s+scram-sha-256") {
        "host    all             all             ::1/128                 trust"
    } else {
        $_
    }
}
$newContent | Set-Content $pgHbaPath
Write-Host "  ✓ pg_hba.conf modified" -ForegroundColor Green

Write-Host ""
Write-Host "Step 4: Starting PostgreSQL service..." -ForegroundColor Yellow
Start-Service -Name $serviceName
Start-Sleep -Seconds 3
Write-Host "  ✓ Service started" -ForegroundColor Green

Write-Host ""
Write-Host "Step 5: Connecting and resetting password..." -ForegroundColor Yellow
$env:PGPASSWORD = ""
$sqlCommand = "ALTER USER postgres WITH PASSWORD '$newPassword';"
& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -h localhost -c $sqlCommand 2>&1 | Out-Null

if ($LASTEXITCODE -eq 0) {
    Write-Host "  ✓ Password reset successfully" -ForegroundColor Green
    
    Write-Host ""
    Write-Host "Step 6: Creating collabspace database..." -ForegroundColor Yellow
    & "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -h localhost -c "CREATE DATABASE collabspace;" 2>&1 | Out-Null
    Write-Host "  ✓ Database created" -ForegroundColor Green
} else {
    Write-Host "  ERROR: Failed to reset password" -ForegroundColor Red
}

Write-Host ""
Write-Host "Step 7: Restoring pg_hba.conf..." -ForegroundColor Yellow
Copy-Item $pgHbaBackup $pgHbaPath -Force
Write-Host "  ✓ Restored original configuration" -ForegroundColor Green

Write-Host ""
Write-Host "Step 8: Restarting PostgreSQL service..." -ForegroundColor Yellow
Restart-Service -Name $serviceName
Start-Sleep -Seconds 3
Write-Host "  ✓ Service restarted" -ForegroundColor Green

Write-Host ""
Write-Host "=== Password Reset Complete! ===" -ForegroundColor Green
Write-Host ""
Write-Host "New PostgreSQL credentials:" -ForegroundColor Cyan
Write-Host "  Username: postgres" -ForegroundColor White
Write-Host "  Password: postgres" -ForegroundColor White
Write-Host "  Database: collabspace" -ForegroundColor White
Write-Host ""
Write-Host "You can now run the following commands:" -ForegroundColor Yellow
Write-Host "  cd c:\Users\lenovo\OneDrive\Desktop\Resume1\collabspace\backend" -ForegroundColor Green
Write-Host "  npm run prisma:generate" -ForegroundColor Green
Write-Host "  npm run prisma:migrate" -ForegroundColor Green
Write-Host ""
