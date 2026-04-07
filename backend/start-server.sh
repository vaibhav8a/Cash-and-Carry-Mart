#!/bin/bash

echo "🚀 Starting Cash & Carry Mart Backend Server"
echo "============================================"

# Check if we're in the backend directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the backend directory"
    echo "💡 Run: cd backend && ./start-server.sh"
    exit 1
fi

echo ""
echo "🔄 Stopping any existing servers..."
# Kill any existing processes on port 5001
lsof -ti:5001 | xargs kill -9 2>/dev/null || true
sleep 2

echo ""
echo "🔍 Checking dependencies..."
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo ""
echo "🔌 Checking database connection..."
# Test database connection
node -e "
const db = require('./config/database');
db.query('SELECT 1 as test')
  .then(() => console.log('✅ Database connection successful'))
  .catch(err => {
    console.log('❌ Database connection failed:', err.message);
    console.log('💡 Make sure Docker containers are running: docker-compose up -d');
    process.exit(1);
  });
" || exit 1

echo ""
echo "🚀 Starting backend server..."
echo "📡 Server will run on: http://localhost:5001"
echo "🏥 Health check: http://localhost:5001/health"
echo ""
echo "📝 Server logs:"
echo "==============="

# Start the server
npm run dev