#!/bin/bash

echo "🔍 Debugging Cash & Carry Order Process"
echo "======================================="

echo ""
echo "1. 🏥 Checking Backend Health..."
curl -s http://localhost:5001/health | jq . || echo "❌ Backend not responding"

echo ""
echo "2. 🛒 Testing Cart API..."
curl -s -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_TOKEN_HERE" \
     http://localhost:5001/api/cart | jq . || echo "❌ Cart API failed"

echo ""
echo "3. 📦 Testing Orders API..."
curl -s -X OPTIONS http://localhost:5001/api/orders -v 2>&1 | grep -E "(HTTP|Access-Control)" || echo "❌ CORS check failed"

echo ""
echo "4. 🔐 Testing Auth Status..."
curl -s http://localhost:5001/api/auth/profile \
     -H "Authorization: Bearer YOUR_TOKEN_HERE" | jq . || echo "❌ Auth check failed"

echo ""
echo "5. 📋 Available Endpoints:"
echo "   - GET  /api/products - List products"
echo "   - GET  /api/cart - Get cart"
echo "   - POST /api/orders - Create order"
echo "   - POST /api/payments/create-intent - Create payment"
echo "   - POST /api/payments/confirm - Confirm payment"

echo ""
echo "🔧 Troubleshooting Steps:"
echo "1. Make sure backend is running: cd backend && npm run dev"
echo "2. Check CORS headers in browser network tab"
echo "3. Verify JWT token is being sent"
echo "4. Check console logs for errors"

echo ""
echo "💡 Common Issues:"
echo "   - CORS: Backend needs proper Access-Control headers"
echo "   - Auth: JWT token missing or expired"
echo "   - Database: MySQL connection issues"
echo "   - Empty Cart: No items to checkout"