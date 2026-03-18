#!/bin/bash
echo "========================================"
echo "  COVID-XRayNet Prototype — Starting..."
echo "========================================"

# Backend
echo ""
echo "→ Setting up backend..."
cd backend
python -m venv venv 2>/dev/null || true
source venv/bin/activate
pip install -r requirements.txt -q
python seed.py
echo ""
echo "→ Starting backend server..."
uvicorn main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!
echo "   Backend running at http://localhost:8000"
echo "   API docs at http://localhost:8000/docs"

# Frontend
echo ""
echo "→ Setting up frontend..."
cd ../frontend
npm install -q
echo "→ Starting frontend server..."
npm run dev &
FRONTEND_PID=$!
echo "   Frontend running at http://localhost:5173"

echo ""
echo "========================================"
echo "  Both services started!"
echo "  Open: http://localhost:5173"
echo "  Press Ctrl+C to stop."
echo "========================================"
wait
