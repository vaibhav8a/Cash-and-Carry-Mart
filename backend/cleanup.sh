#!/bin/bash

echo "🧹 Cleaning up problematic files..."

# Remove test.js file that's causing issues
if [ -f "/Users/vaibhavsrivastava/Documents/DBMS_Project/backend/routes/test.js" ]; then
    rm "/Users/vaibhavsrivastava/Documents/DBMS_Project/backend/routes/test.js"
    echo "✅ Removed problematic test.js file"
fi

echo "✅ Cleanup complete!"