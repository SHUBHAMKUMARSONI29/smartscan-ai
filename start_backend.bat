@echo off
title SmartScan AI - Backend Server
echo ===================================================
echo   Starting SmartScan AI Flask Backend on port 5000
echo ===================================================
cd backend
if exist ".venv\Scripts\python.exe" (
    ".venv\Scripts\python.exe" app.py
) else (
    python app.py
)
pause
