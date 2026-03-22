#!/bin/bash
# Start both frontend and backend for development

echo "🚀 Démarrage de Crypto Exchange (Frontend + Backend)"
echo "======================================================"
echo ""
echo "Frontend: http://localhost:5173"
echo "Backend:  http://localhost:3001"
echo ""
echo "Appuyez sur Ctrl+C pour arrêter tout"
echo ""

# Start backend in background
cd server
npm run dev &
BACKEND_PID=$!

# Start frontend
cd ..
npm run dev

# Cleanup
kill $BACKEND_PID 2>/dev/null
