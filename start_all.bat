@echo off
title SmartScan AI - Full Stack Launcher
echo ===================================================
echo   Launching SmartScan AI (Backend + Frontend)
echo ===================================================
start "SmartScan AI Backend" cmd /c "start_backend.bat"
timeout /t 3 /nobreak >nul
start "SmartScan AI Frontend" cmd /c "start_frontend.bat"
timeout /t 4 /nobreak >nul
start http://localhost:5173
echo.
echo Both servers started!
echo Frontend: http://localhost:5173
echo Backend API: http://localhost:5000/api/health
echo.
