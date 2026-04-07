const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Apply authentication and admin check to all admin routes
router.use(authenticateToken);
router.use(requireAdmin);

// @desc    Get admin dashboard data
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
router.get('/dashboard', async (req, res) => {
  try {
    console.log('📊 Admin dashboard request from:', req.user.email);

    // Get total orders
    const totalOrdersResult = await db.query(`
      SELECT COUNT(*) as total_orders 
      FROM orders
    `);

    // Get total revenue
    const totalRevenueResult = await db.query(`
      SELECT 
        COALESCE(SUM(total_amount), 0) as total_revenue,
        COALESCE(SUM(CASE WHEN status = 'delivered' THEN total_amount ELSE 0 END), 0) as completed_revenue
      FROM orders
    `);

    // Get total customers
    const totalCustomersResult = await db.query(`
      SELECT COUNT(*) as total_customers 
      FROM users 
      WHERE user_type = 'customer' AND is_active = true
    `);

    // Get low stock items (less than 10)
    const lowStockResult = await db.query(`
      SELECT COUNT(*) as low_stock_count
      FROM inventory 
      WHERE quantity_in_stock < 10
    `);

    // Get recent orders
    const recentOrdersResult = await db.query(`
      SELECT 
        o.order_id,
        o.total_amount,
        o.status,
        o.created_at,
        CONCAT(u.first_name, ' ', u.last_name) as customer_name,
        u.email as customer_email
      FROM orders o
      JOIN users u ON o.user_id = u.user_id
      ORDER BY o.created_at DESC
      LIMIT 10
    `);

    // Get order status counts
    const orderStatusResult = await db.query(`
      SELECT 
        status,
        COUNT(*) as count
      FROM orders
      GROUP BY status
    `);

    // Get top selling products
    const topProductsResult = await db.query(`
      SELECT 
        p.product_name,
        SUM(oi.quantity) as total_sold,
        SUM(oi.subtotal) as total_revenue
      FROM order_items oi
      JOIN products p ON oi.product_id = p.product_id
      GROUP BY p.product_id, p.product_name
      ORDER BY total_sold DESC
      LIMIT 5
    `);

    const dashboardData = {
      total_orders: totalOrdersResult[0]?.total_orders || 0,
      total_revenue: parseFloat(totalRevenueResult[0]?.total_revenue || 0),
      completed_revenue: parseFloat(totalRevenueResult[0]?.completed_revenue || 0),
      total_customers: totalCustomersResult[0]?.total_customers || 0,
      low_stock_count: lowStockResult[0]?.low_stock_count || 0,
      recent_orders: recentOrdersResult || [],
      order_status_counts: orderStatusResult || [],
      top_products: topProductsResult || []
    };

    console.log('📊 Dashboard data compiled successfully');

    res.json({
      success: true,
      message: 'Dashboard data retrieved successfully',
      data: dashboardData
    });

  } catch (error) {
    console.error('📊 Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard data',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get all orders for admin
// @route   GET /api/admin/orders
// @access  Private (Admin only)
router.get('/orders', async (req, res) => {
  try {
    console.log('📦 Admin orders request');

    const { page = 1, limit = 20, status, search } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = [];
    let queryParams = [];

    if (status && status !== 'all') {
      whereConditions.push('o.status = ?');
      queryParams.push(status);
    }

    if (search) {
      whereConditions.push(`(
        CONCAT(u.first_name, ' ', u.last_name) LIKE ? OR 
        u.email LIKE ? OR 
        o.order_id LIKE ?
      )`);
      const searchPattern = `%${search}%`;
      queryParams.push(searchPattern, searchPattern, searchPattern);
    }

    const whereClause = whereConditions.length > 0
      ? `WHERE ${whereConditions.join(' AND ')}`
      : '';

    // Get orders with pagination
    const orders = await db.query(`
      SELECT 
        o.*,
        CONCAT(u.first_name, ' ', u.last_name) as customer_name,
        u.email as customer_email,
        COUNT(oi.order_item_id) as total_items
      FROM orders o
      JOIN users u ON o.user_id = u.user_id
      LEFT JOIN order_items oi ON o.order_id = oi.order_id
      ${whereClause}
      GROUP BY o.order_id
      ORDER BY o.created_at DESC
      LIMIT ? OFFSET ?
    `, [...queryParams, parseInt(limit), parseInt(offset)]);

    // Get total count for pagination
    const totalResult = await db.query(`
      SELECT COUNT(DISTINCT o.order_id) as total
      FROM orders o
      JOIN users u ON o.user_id = u.user_id
      ${whereClause}
    `, queryParams);

    const total = totalResult[0]?.total || 0;
    const totalPages = Math.ceil(total / limit);

    console.log(`📦 Retrieved ${orders.length} orders`);

    res.json({
      success: true,
      message: 'Orders retrieved successfully',
      data: {
        orders,
        pagination: {
          current_page: parseInt(page),
          total_pages: totalPages,
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('📦 Admin orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve orders',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Update order status
// @route   PUT /api/admin/orders/:id/status
// @access  Private (Admin only)
router.put('/orders/:id/status', async (req, res) => {
  try {
    const orderId = req.params.id;
    const { status, tracking_number, notes } = req.body;

    console.log('📦 Updating order status:', orderId, 'to:', status);

    // Validate status
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Valid statuses: ' + validStatuses.join(', ')
      });
    }

    // Check if order exists
    const orderCheck = await db.query(`
      SELECT order_id, status as current_status 
      FROM orders 
      WHERE order_id = ?
    `, [orderId]);

    if (!orderCheck || orderCheck.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Update order
    let updateFields = ['status = ?', 'updated_at = NOW()'];
    let updateValues = [status];

    if (tracking_number) {
      updateFields.push('tracking_number = ?');
      updateValues.push(tracking_number);
    }

    if (notes) {
      updateFields.push('notes = ?');
      updateValues.push(notes);
    }

    updateValues.push(orderId);

    await db.query(`
      UPDATE orders 
      SET ${updateFields.join(', ')}
      WHERE order_id = ?
    `, updateValues);

    // If order is cancelled, restore inventory
    if (status === 'cancelled' && orderCheck[0].current_status !== 'cancelled') {
      const orderItems = await db.query(`
        SELECT product_id, quantity 
        FROM order_items 
        WHERE order_id = ?
      `, [orderId]);

      for (const item of orderItems) {
        await db.query(`
          UPDATE inventory 
          SET quantity_in_stock = quantity_in_stock + ?,
              last_updated = NOW()
          WHERE product_id = ?
        `, [item.quantity, item.product_id]);
      }

      console.log('📦 Inventory restored for cancelled order');
    }

    console.log('📦 Order status updated successfully');

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: {
        order_id: orderId,
        status: status,
        tracking_number: tracking_number
      }
    });

  } catch (error) {
    console.error('📦 Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update order status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get order details for admin
// @route   GET /api/admin/orders/:id
// @access  Private (Admin only)
router.get('/orders/:id', async (req, res) => {
  try {
    const orderId = req.params.id;

    console.log('📦 Admin getting order details:', orderId);

    // Get order details
    const orderResult = await db.query(`
      SELECT 
        o.*,
        CONCAT(u.first_name, ' ', u.last_name) as customer_name,
        u.email as customer_email,
        u.phone as customer_phone
      FROM orders o
      JOIN users u ON o.user_id = u.user_id
      WHERE o.order_id = ?
    `, [orderId]);

    if (!orderResult || orderResult.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const order = orderResult[0];

    // Get order items
    const items = await db.query(`
      SELECT 
        oi.*,
        p.product_name,
        p.image_url,
        c.category_name
      FROM order_items oi
      JOIN products p ON oi.product_id = p.product_id
      LEFT JOIN categories c ON p.category_id = c.category_id
      WHERE oi.order_id = ?
      ORDER BY oi.order_item_id
    `, [orderId]);

    // Parse shipping address if it's stored as JSON
    if (order.shipping_address && typeof order.shipping_address === 'string') {
      try {
        order.shipping_address = JSON.parse(order.shipping_address);
      } catch (e) {
        console.warn('Failed to parse shipping address JSON');
      }
    }

    order.items = items;

    console.log('📦 Order details retrieved successfully');

    res.json({
      success: true,
      message: 'Order details retrieved successfully',
      data: order
    });

  } catch (error) {
    console.error('📦 Get order details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve order details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get all users for admin
// @route   GET /api/admin/users
// @access  Private (Admin only)
router.get('/users', async (req, res) => {
  try {
    console.log('👥 Admin users request');

    const { page = 1, limit = 20, user_type, search } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = [];
    let queryParams = [];

    if (user_type && user_type !== 'all') {
      whereConditions.push('user_type = ?');
      queryParams.push(user_type);
    }

    if (search) {
      whereConditions.push(`(
        first_name LIKE ? OR 
        last_name LIKE ? OR 
        email LIKE ? OR 
        username LIKE ?
      )`);
      const searchPattern = `%${search}%`;
      queryParams.push(searchPattern, searchPattern, searchPattern, searchPattern);
    }

    const whereClause = whereConditions.length > 0
      ? `WHERE ${whereConditions.join(' AND ')}`
      : '';

    const users = await db.query(`
      SELECT 
        user_id, username, email, first_name, last_name,
        phone, city, state, user_type, is_active, created_at, last_login
      FROM users
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `, [...queryParams, parseInt(limit), parseInt(offset)]);

    const totalResult = await db.query(`
      SELECT COUNT(*) as total
      FROM users
      ${whereClause}
    `, queryParams);

    const total = totalResult[0]?.total || 0;
    const totalPages = Math.ceil(total / limit);

    console.log(`👥 Retrieved ${users.length} users`);

    res.json({
      success: true,
      message: 'Users retrieved successfully',
      data: {
        users,
        pagination: {
          current_page: parseInt(page),
          total_pages: totalPages,
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('👥 Admin users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve users',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;