@echo off
echo ====================================
echo   Restarting Next.js Dev Server
echo ====================================
echo.
echo Stopping any running Next.js processes...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul

echo.
echo Starting dev server with updated environment...
cd /d d:\Filezen
npm run dev
