@echo off
echo ================================================
echo   SubTrack - Subscription Management System
echo ================================================
echo.
echo [1/3] Installing Backend dependencies...
cd backend
call npm install
echo.
echo [2/3] Setting up database...
call npx prisma generate
call npx prisma migrate dev --name init
call node src/seed.js
echo.
echo [3/3] Installing Frontend dependencies...
cd ..\frontend
call npm install
echo.
echo ================================================
echo   Setup COMPLETE!
echo   Run START.bat to launch the app
echo ================================================
pause
