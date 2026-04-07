const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');

const app = express();
const PORT = 5001;

// Database connection
const db = mysql.createPool({
  host: 'localhost',
  port: 3307,
  user: 'root',
  password: 'root',
  database: 'cash_carry_mart'
});

// CORS
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());

console.log('🚀 Starting SIMPLE server for login...');

// Test
app.get('/api/test', (req, res) => {
  res.json({ success: true, message: 'Simple server working!' });
});

// SIMPLE LOGIN
app.post('/api/auth/login', async (req, res) => {
  console.log('🔐 LOGIN attempt for:', req.body.email);

  try {
    const { email, password } = req.body;

    // Get user
    const [users] = await db.execute(
      'SELECT user_id, username, email, password_hash, first_name, last_name, phone, user_type FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      console.log('❌ User not found');
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const user = users[0];
    console.log('👤 Found user:', user.email);

    // Check password
    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      console.log('❌ Wrong password');
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    console.log('✅ Password correct');

    // Generate token
    const token = jwt.sign(
      { userId: user.user_id, email: user.email },
      'secret-key',
      { expiresIn: '7d' }
    );

    console.log('🎉 LOGIN SUCCESS for:', user.email);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          user_id: user.user_id,
          username: user.username,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          phone: user.phone,
          role: user.user_type
        }
      }
    });

  } catch (error) {
    console.error('💥 LOGIN ERROR:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message
    });
  }
});

// SIMPLE REGISTER
app.post('/api/auth/register', async (req, res) => {
  console.log('📝 REGISTER attempt for:', req.body.email);

  try {
    const { email, password, first_name, last_name, phone } = req.body;
    const username = email.split('@')[0];

    // Check if exists
    const [existing] = await db.execute(
      'SELECT email FROM users WHERE email = ?',
      [email]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists'
      });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await db.execute(
      'INSERT INTO users (username, email, password_hash, first_name, last_name, phone, user_type) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [username, email, password_hash, first_name, last_name, phone, 'customer']
    );

    console.log('✅ User registered with ID:', result.insertId);

    // Generate token
    const token = jwt.sign(
      { userId: result.insertId, email },
      'secret-key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        token,
        user: {
          user_id: result.insertId,
          username,
          email,
          first_name,
          last_name,
          phone,
          role: 'customer'
        }
      }
    });

  } catch (error) {
    console.error('💥 REGISTER ERROR:', error.message);
    res.status(500).json({
      success: false,
      message: 'Registration failed: ' + error.message
    });
  }
});

// PRODUCTS ROUTES
app.get('/api/products', async (req, res) => {
  console.log('📦 Getting products...');

  try {
    const [products] = await db.execute(
      'SELECT * FROM products WHERE is_active = 1 ORDER BY product_name'
    );

    console.log('✅ Found', products.length, 'products');

    res.json({
      success: true,
      data: products
    });
  } catch (error) {
    console.error('💥 PRODUCTS ERROR:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products: ' + error.message
    });
  }
});

// CATEGORIES ROUTES
app.get('/api/categories', async (req, res) => {
  console.log('📁 Getting categories...');

  try {
    const [categories] = await db.execute(
      'SELECT * FROM categories WHERE is_active = 1 ORDER BY category_name'
    );

    console.log('✅ Found', categories.length, 'categories');

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('💥 CATEGORIES ERROR:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories: ' + error.message
    });
  }
});

// CHECK PRODUCTS TABLE SCHEMA
app.get('/api/check-products', async (req, res) => {
  try {
    const [columns] = await db.execute('DESCRIBE products');
    console.log('📋 Products table schema:', columns);

    const [sampleProducts] = await db.execute('SELECT * FROM products LIMIT 5');
    console.log('📦 Sample products:', sampleProducts);

    res.json({
      success: true,
      schema: columns,
      sampleData: sampleProducts
    });
  } catch (error) {
    console.error('💥 Error checking products schema:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
}); // CART ROUTES
app.get('/api/cart', async (req, res) => {
  console.log('🛒 Getting cart...');

  try {
    // For now, return empty cart - you can implement proper cart later
    res.json({
      success: true,
      data: []
    });
  } catch (error) {
    console.error('💥 CART GET ERROR:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to get cart: ' + error.message
    });
  }
});

app.post('/api/cart', async (req, res) => {
  console.log('🛒 Adding to cart:', req.body);

  try {
    const { product_id, quantity } = req.body;

    // For now, just return success - implement proper cart storage later
    res.json({
      success: true,
      message: 'Item added to cart successfully',
      data: {
        product_id,
        quantity,
        cart_item_id: Date.now() // temporary ID
      }
    });
  } catch (error) {
    console.error('💥 CART ADD ERROR:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to add to cart: ' + error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Simple server running on port ${PORT}`);
  console.log(`✅ Products: http://localhost:${PORT}/api/products`);
  console.log(`✅ Cart: http://localhost:${PORT}/api/cart`);
});

process.on('SIGINT', () => {
  console.log('\nShutting down...');
  process.exit(0);
});

// ORDER ROUTES - ADD THESE FOR CHECKOUT FUNCTIONALITY
app.post('/api/orders', async (req, res) => {
  console.log('📦 Creating order:', req.body);

  try {
    const { user_id, items, total_amount, shipping_address, payment_method, phone, notes } = req.body;

    // Ensure total_amount is a valid number
    const orderTotal = parseFloat(total_amount) || 0.00;
    console.log('💰 Order total being saved:', orderTotal);

    // Insert order into orders table
    const [orderResult] = await db.execute(
      'INSERT INTO orders (user_id, total_amount, order_status, shipping_address, payment_method, phone, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())',
      [user_id || 1, orderTotal, 'pending', shipping_address || 'Default Address', payment_method || 'card', phone, notes]
    );

    const orderId = orderResult.insertId;
    console.log('✅ Order created with ID:', orderId, 'Total:', orderTotal);

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: {
        order_id: orderId,
        order_number: `ORD-${orderId.toString().padStart(6, '0')}`,
        status: 'pending',
        total_amount: orderTotal,
        user_id: user_id || 1,
        items: items || []
      }
    });

  } catch (error) {
    console.error('💥 ORDER ERROR:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to create order: ' + error.message
    });
  }
}); app.get('/api/orders', async (req, res) => {
  console.log('📋 Getting orders...');

  try {
    const [orders] = await db.execute(
      'SELECT * FROM orders ORDER BY created_at DESC LIMIT 20'
    );

    console.log('✅ Found', orders.length, 'orders');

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