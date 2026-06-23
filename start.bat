@echo off
title ChatAfrica - Starting...

echo ========================================
echo   ChatAfrica - Starting Both Servers
echo ========================================
echo.

echo [1/4] Installing backend dependencies...
cd /d "%~dp0backend"
call python -m pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo FAILED: Could not install backend dependencies.
    pause
    exit /b %errorlevel%
)
echo OK.
echo.

echo [2/4] Starting Backend (port 8000)...
start "ChatAfrica-Backend" cmd /c "cd /d "%~dp0backend" && python -m uvicorn app.main:app --reload --port 8000"
timeout /t 3 /nobreak >nul
echo OK.
echo.

echo [3/4] Installing frontend dependencies...
cd /d "%~dp0frontend"
call npm install
if %errorlevel% neq 0 (
    echo FAILED: Could not install frontend dependencies.
    pause
    exit /b %errorlevel%
)
echo OK.
echo.

echo [4/4] Starting Frontend (port 5173)...
start "ChatAfrica-Frontend" cmd /c "cd /d "%~dp0frontend" && npm run dev"
timeout /t 3 /nobreak >nul
echo OK.
echo.

echo ========================================
echo   ChatAfrica is starting up!
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:8000
echo   Close this window to stop everything.
echo ========================================
echo.
echo Press any key to open the website...
pause >nul
start http://localhost:5173
