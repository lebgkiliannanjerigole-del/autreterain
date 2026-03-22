@echo off
REM Start both frontend and backend for development

echo.
echo 🚀 Demarrage de Crypto Exchange (Frontend + Backend)
echo ======================================================
echo.
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:3001
echo.
echo Appuyez sur Ctrl+C pour arreter tout
echo.

REM Start backend in new window
cd server
start "Crypto Exchange Backend" cmd /k npm run dev

REM Start frontend
cd ..
npm run dev

pause
