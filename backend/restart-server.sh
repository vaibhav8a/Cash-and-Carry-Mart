#!/bin/bash

echo "🔄 Restarting Cash & Carry Mart Backend Server"
echo "=============================================="

# Check if we're in the backend directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the backend directory"
    exit 1
fi

echo ""
echo "🛑 Stopping any existing server..."
# Kill any existing server processes
pkill -f "node.*server.js" 2>/dev/null || true
pkill -f "nodemon.*server.js" 2>/dev/null || true

echo ""
echo "🔄 Starting backend server..."
npm run dev &

echo ""
echo "⏳ Waiting for server to start..."
sleep 3

echo ""
echo "🏥 Checking server health..."
if curl -s http://localhost:5001/health > /dev/null; then
    echo "✅ Backend server is running successfully!"
    echo "🌐 Server: http://localhost:5001"
    echo "📋 Health: http://localhost:5001/health"
else
    echo "❌ Server health check failed"
    echo "📝 Check server logs for errors"
fi

echo ""
echo "🔧 CORS Configuration:"
echo "   - Origin: http://localhost:3000"
echo "   - Methods: GET, POST, PUT, DELETE, OPTIONS"
echo "   - Headers: Content-Type, Authorization"

echo ""
echo "🚀 Backend server restart complete!"