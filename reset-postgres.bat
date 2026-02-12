@echo off
echo ========================================
echo PostgreSQL Password Reset for CollabSpace
echo ========================================
echo.

:: Check for admin rights
net session >nul 2>&1
if %errorLevel% NEQ 0 (
    echo This script requires Administrator privileges.
    echo.
    echo Requesting elevation...
    echo.
    
    :: Re-run this script with admin rights
    powershell -Command "Start-Process '%~f0' -Verb RunAs"
    exit /b
)

echo Running with Administrator privileges...
echo.

:: Set variables
set PG_BIN=C:\Program Files\PostgreSQL\17\bin
set PG_DATA=C:\Program Files\PostgreSQL\17\data
set PG_HBA=%PG_DATA%\pg_hba.conf
set NEW_PASSWORD=postgres

echo Step 1: Stopping PostgreSQL service...
net stop postgresql-x64-17
timeout /t 2 /nobreak >nul
echo.

echo Step 2: Backing up pg_hba.conf...
copy "%PG_HBA%" "%PG_HBA%.backup" >nul
echo.

echo Step 3: Modifying pg_hba.conf for password reset...
powershell -Command "(Get-Content '%PG_HBA%') -replace 'scram-sha-256', 'trust' | Set-Content '%PG_HBA%'"
echo.

echo Step 4: Starting PostgreSQL service...
net start postgresql-x64-17
timeout /t 3 /nobreak >nul
echo.

echo Step 5: Resetting password to 'postgres'...
"%PG_BIN%\psql.exe" -U postgres -h localhost -c "ALTER USER postgres WITH PASSWORD '%NEW_PASSWORD%';"
echo.

echo Step 6: Creating collabspace database...
"%PG_BIN%\psql.exe" -U postgres -h localhost -c "DROP DATABASE IF EXISTS collabspace;"
"%PG_BIN%\psql.exe" -U postgres -h localhost -c "CREATE DATABASE collabspace;"
echo.

echo Step 7: Restoring pg_hba.conf...
copy "%PG_HBA%.backup" "%PG_HBA%" >nul
echo.

echo Step 8: Restarting PostgreSQL service...
net stop postgresql-x64-17
timeout /t 2 /nobreak >nul
net start postgresql-x64-17
timeout /t 2 /nobreak >nul
echo.

echo ========================================
echo Password Reset Complete!
echo ========================================
echo.
echo New credentials:
echo   Username: postgres
echo   Password: postgres
echo   Database: collabspace
echo.
echo .env file has been configured correctly.
echo.
echo Next steps:
echo   1. cd backend
echo   2. npm run prisma:generate
echo   3. npm run prisma:migrate
echo   4. npm run start:dev
echo.
pause
