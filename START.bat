@echo off
echo ================================================
echo   Starting SubTrack - Subscription Management
echo ================================================
echo.
echo Starting Backend on http://localhost:5000 ...
start "SubTrack Backend" cmd /k "cd /d "%~dp0backend" && npm run dev"

echo Starting Frontend on http://localhost:5173 ...
start "SubTrack Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

timeout /t 4 /nobreak >nul
echo.
echo ================================================
echo   App is running!
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:5000/api/health
echo   Login:    raj@test.com / test123
echo ================================================
pause
