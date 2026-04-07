#!/bin/bash

echo "🔍 Debugging Frontend-Backend Connection"
echo "========================================"

BASE_URL="http://localhost:5001"

echo ""
echo "1. Testing Products API Response..."
echo "-----------------------------------"
response=$(curl -s "$BASE_URL/api/products?limit=3")
echo "Raw Response:"
echo "$response"

echo ""
echo "2. Testing Categories API Response..."  
echo "------------------------------------"
categories=$(curl -s "$BASE_URL/api/categories")
echo "Raw Response:"
echo "$categories"

echo ""
echo "3. Testing Login Response..."
echo "----------------------------"
login_response=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@cashcarry.com", "password": "secret"}')
echo "Raw Response:"
echo "$login_response"

echo ""
echo "4. Checking Response Structure..."
echo "--------------------------------"
echo "Products response structure:"
echo "$response" | head -c 500

echo ""
echo ""
echo "Categories response structure:"  
echo "$categories" | head -c 500