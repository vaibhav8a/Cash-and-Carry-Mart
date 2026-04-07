#!/bin/bash

echo "🔍 CHECKING SERVER.JS CONFIGURATION"
echo "==================================="

SERVER_FILE="/Users/vaibhavsrivastava/Documents/DBMS_Project/backend/server.js"

if [ ! -f "$SERVER_FILE" ]; then
    echo "❌ server.js not found!"
    exit 1
fi

echo ""
echo "Checking for required middleware and routes..."
echo ""

# Check for express.json()
if grep -q "express.json()" "$SERVER_FILE"; then
    echo "✅ express.json() middleware found"
else
    echo "❌ express.json() middleware MISSING!"
    echo "   Add: app.use(express.json());"
fi

# Check for CORS
if grep -q "cors()" "$SERVER_FILE"; then
    echo "✅ CORS middleware found"
else
    echo "⚠️  CORS might be missing"
    echo "   Add: const cors = require('cors'); app.use(cors());"
fi

# Check for orders route
if grep -q "/api/orders" "$SERVER_FILE"; then
    echo "✅ Orders route registration found"
else
    echo "❌ ORDERS ROUTE REGISTRATION MISSING!"
    echo "   Add: app.use('/api/orders', require('./routes/orders'));"
fi

echo ""
echo "Checking orders.js file..."
echo ""

ORDERS_FILE="/Users/vaibhavsrivastava/Documents/DBMS_Project/backend/routes/orders.js"

if [ ! -f "$ORDERS_FILE" ]; then
    echo "❌ orders.js file not found!"
else
    echo "✅ orders.js file exists"
    
    # Check for syntax errors
    if node -c "$ORDERS_FILE" 2>/dev/null; then
        echo "✅ orders.js has no syntax errors"
    else
        echo "❌ orders.js has SYNTAX ERRORS!"
        node -c "$ORDERS_FILE"
    fi
fi

echo ""
echo "🎯 RECOMMENDED ACTIONS:"
echo ""
echo "1. If orders route missing from server.js:"
echo "   Add this line after other routes:"
echo "   app.use('/api/orders', require('./routes/orders'));"
echo ""
echo "2. Restart backend server"
echo "3. Watch console for '📍 Orders route file loaded successfully'"
echo "4. Test with: curl -X POST http://localhost:5001/api/orders"
echo ""