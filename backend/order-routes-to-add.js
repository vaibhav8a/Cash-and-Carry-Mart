// Add this to your simple-login-server.js after the cart routes

// ORDER ROUTES
app.post('/api/orders', async (req, res) => {
    console.log('📦 Creating order:', req.body);

    try {
        const { user_id, items, total_amount, shipping_address, payment_method } = req.body;

        // Insert order into orders table
        const [orderResult] = await db.execute(
            'INSERT INTO orders (user_id, total_amount, order_status, shipping_address, payment_method, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
            [user_id, total_amount, 'pending', shipping_address || 'Default Address', payment_method || 'card']
        );

        const orderId = orderResult.insertId;
        console.log('✅ Order created with ID:', orderId);

        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            data: {
                order_id: orderId,
                order_number: `ORD-${orderId.toString().padStart(6, '0')}`,
                status: 'pending',
                total_amount: total_amount,
                items: items
            }
        });

    } catch (error) {
        console.error('💥 ORDER ERROR:', error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to create order: ' + error.message
        });
    }
});

app.get('/api/orders', async (req, res) => {
    try {
        const [orders] = await db.execute(
            'SELECT * FROM orders ORDER BY created_at DESC LIMIT 20'
        );

        res.json({
            success: true,
            data: orders
        });
    } catch (error) {
        console.error('💥 ORDERS GET ERROR:', error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to get orders: ' + error.message
        });
    }
});