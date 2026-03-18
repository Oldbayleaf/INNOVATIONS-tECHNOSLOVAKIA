@echo off
echo ========================================
echo   COVID-XRayNet Prototype — Starting...
echo ========================================

:: Backend
echo.
echo → Setting up backend...
cd backend
python -m venv venv 2>NUL
call venv\Scripts\activate.bat
pip install -r requirements.txt -q
python seed.py
echo.
echo → Starting backend server...
start "COVID-XRayNet Backend" uvicorn main:app --host 0.0.0.0 --port 8000 --reload
echo    Backend running at http://localhost:8000
echo    API docs at http://localhost:8000/docs

:: Frontend
echo.
echo → Setting up frontend...
cd ..\frontend
call npm install -q
echo → Starting frontend server...
start "COVID-XRayNet Frontend" npm run dev
echo    Frontend running at http://localhost:5173

echo.
echo ========================================
echo   Both services started!
echo   Open: http://localhost:5173
echo ========================================
pause
