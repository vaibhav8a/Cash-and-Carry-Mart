#!/bin/bash

echo "🔍 DEBUGGING CHECKOUT 500 ERROR"
echo "==============================="

echo ""
echo "📊 TESTING DATABASE TABLES..."
echo ""

# Test database connection and tables
cat > /Users/vaibhavsrivastava/Documents/DBMS_Project/backend/test-db.js << 'EOF'
const db = require('./config/database');

async function testDatabase() {
    try {
        console.log('🔗 Testing database connection...');
        
        // Test basic connection
        await db.query('SELECT 1 as test');
        console.log('✅ Database connection working');
        
        // Check if tables exist
        console.log('\n📋 Checking required tables...');
        
        const tables = ['users', 'products', 'shopping_cart', 'orders', 'order_items'];
        
        for (const table of tables) {
            try {
                const result = await db.query(`DESCRIBE ${table}`);
                console.log(`✅ Table '${table}' exists with ${result.length} columns`);
            } catch (error) {
                console.log(`❌ Table '${table}' missing or error: ${error.message}`);
            }
        }
        
        // Test a sample cart query
        console.log('\n🛒 Testing cart query...');
        try {
            const result = await db.query(`
                SELECT COUNT(*) as cart_count 
                FROM shopping_cart sc
                INNER JOIN products p ON sc.product_id = p.product_id
                WHERE sc.user_id = 999999
            `);
            console.log('✅ Cart query structure works');
        } catch (error) {
            console.log(`❌ Cart query failed: ${error.message}`);
        }
        
        // Test order creation structure
        console.log('\n📦 Testing order creation...');
        try {
            await db.query(`
                DESCRIBE orders
            `);
            console.log('✅ Orders table structure accessible');
        } catch (error) {
            console.log(`❌ Orders table issue: ${error.message}`);
        }
        
        console.log('\n✅ Database diagnostics complete!');
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Database test failed:', error.message);
        process.exit(1);
    }
}

testDatabase();
EOF

echo "Running database diagnostics..."
cd /Users/vaibhavsrivastava/Documents/DBMS_Project/backend
node test-db.js

echo ""
echo "🔧 SIMPLIFIED ORDER CREATION:"
echo ""

echo "✅ Removed complex JOIN operations"
echo "✅ Added step-by-step logging"
echo "✅ Simplified address handling"
echo "✅ Removed optional fields (subtotal, discount)"
echo "✅ Better error handling at each step"
echo ""

echo "🧪 TEST CHECKOUT NOW:"
echo ""

echo "1. Add items to cart"
echo "2. Go to checkout"
echo "3. Fill basic shipping info:"
echo "   { street: '123 Main St', city: 'City', zip: '12345' }"
echo "4. Click 'Place Order'"
echo "5. Check backend logs for detailed step-by-step progress"
echo ""

echo "📝 BACKEND LOGS WILL SHOW:"
echo ""
echo "• Step 1: Fetching cart items..."
echo "• Step 2: Calculating total..."
echo "• Step 3: Creating order..."
echo "• Step 4: Creating order items..."
echo "• Step 5: Clearing cart..."
echo "• === ORDER CREATION SUCCESS ==="
echo ""

echo "If it still fails, the database diagnostics above will show the issue!"