const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

console.log('✅ Orders route loaded');

// TEST ENDPOINT - Check if route is working
router.get('/test', (req, res) => {
  console.log('🧪 TEST: Orders route is working!');
  res.json({
    success: true,
    message: 'Orders route is working!',
    timestamp: new Date().toISOString()
  });
});

// Get all orders for user
router.get('/', authenticateToken, async (req, res) => {
  console.log('📋 GET /api/orders - User:', req.user.userId);

  try {
    const orders = await db.query(
      `SELECT o.*, COUNT(oi.order_item_id) as item_count
       FROM orders o
       LEFT JOIN order_items oi ON o.order_id = oi.order_id
       WHERE o.user_id = ?
       GROUP BY o.order_id
       ORDER BY o.created_at DESC`,
      [req.user.userId]
    );

    console.log('✅ Found orders:', orders.length);

    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error('❌ Error fetching orders:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Create new order - SIMPLIFIED FOR DEBUGGING
router.post('/', authenticateToken, async (req, res) => {
  console.log('🔥🔥🔥 POST /api/orders called! 🔥🔥🔥');
  console.log('User:', req.user);
  console.log('Body:', req.body);

  try {
    const { shipping_address, billing_address } = req.body;
    const userId = req.user.userId;

    console.log('Step 1: Validating address...');
    if (!shipping_address || !shipping_address.street || !shipping_address.city) {
      console.log('❌ Invalid shipping address');
      return res.status(400).json({
        success: false,
        message: 'Please provide complete shipping address'
      });
    }

    console.log('Step 2: Fetching cart items...');
    const cartItems = await db.query(
      `SELECT ci.*, p.product_name, p.price, p.stock_quantity 
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.product_id
       WHERE ci.user_id = ?`,
      [userId]
    );

    console.log('Cart items found:', cartItems.length);

    if (!cartItems || cartItems.length === 0) {
      console.log('❌ Cart is empty');
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty. Please add items before placing an order.'
      });
    }

    console.log('Step 3: Checking stock...');
    for (const item of cartItems) {
      if (item.stock_quantity < item.quantity) {
        console.log(`❌ Insufficient stock for ${item.product_name}`);
        return res.status(400).json({
          success: false,
          message: `Sorry, ${item.product_name} has insufficient stock. Available: ${item.stock_quantity}, Requested: ${item.quantity}`
        });
      }
    }

    console.log('Step 4: Calculating total...');
    const totalAmount = cartItems.reduce((sum, item) => {
      return sum + (parseFloat(item.price) * parseInt(item.quantity));
    }, 0);
    console.log('Total amount:', totalAmount);

    console.log('Step 5: Creating order...');
    const orderNumber = 'ORD' + Date.now();
    const shippingAddressStr = JSON.stringify(shipping_address);
    const billingAddressStr = billing_address ? JSON.stringify(billing_address) : shippingAddressStr;

    const orderResult = await db.query(
      `INSERT INTO orders (user_id, order_number, total_amount, status, shipping_address, billing_address, created_at)
       VALUES (?, ?, ?, 'pending', ?, ?, NOW())`,
      [userId, orderNumber, totalAmount, shippingAddressStr, billingAddressStr]
    );

    const orderId = orderResult.insertId;
    console.log('✅ Order created! ID:', orderId);

    console.log('Step 6: Adding order items...');
    for (const item of cartItems) {
      await db.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price)
         VALUES (?, ?, ?, ?)`,
        [orderId, item.product_id, item.quantity, item.price]
      );
      console.log(`  ✅ Added ${item.product_name}`);
    }

    console.log('Step 7: Updating stock...');
    for (const item of cartItems) {
      await db.query(
        `UPDATE products SET stock_quantity = stock_quantity - ? WHERE product_id = ?`,
        [item.quantity, item.product_id]
      );
      console.log(`  ✅ Updated stock for ${item.product_name}`);
    }

    console.log('Step 8: Clearing cart...');
    await db.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);
    console.log('  ✅ Cart cleared');

    console.log('🎉🎉🎉 ORDER PLACED SUCCESSFULLY! 🎉🎉🎉');

    res.json({
      success: true,
      message: 'Order placed successfully!',
      data: {
        order_id: orderId,
        order_number: orderNumber,
        total_amount: totalAmount,
        status: 'pending',
        items_count: cartItems.length
      }
    });

  } catch (error) {
    console.error('💥💥💥 ERROR CREATING ORDER:', error);
    console.error('Stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
      error: error.toString()
    });
  }
});

// Get order by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const orders = await db.query(
      'SELECT * FROM orders WHERE order_id = ? AND user_id = ?',
      [req.params.id, req.user.userId]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const orderItems = await db.query(
      `SELECT oi.*, p.product_name, p.image_url
       FROM order_items oi
       JOIN products p ON oi.product_id = p.product_id
       WHERE oi.order_id = ?`,
      [req.params.id]
    );

    const order = orders[0];
    order.items = orderItems;

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;