const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');

const app = express();
const PORT = 5001;

console.log('🚀 Starting server with REAL MySQL database...');

// Database connection
const db = mysql.createPool({
    host: 'localhost',
    port: 3307,
    user: 'root',
    password: 'root',
    database: 'cash_carry_mart',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test database connection
db.getConnection()
    .then(connection => {
        console.log('✅ Database connected successfully');
        connection.release();
    })
    .catch(err => {
        console.error('❌ Database connection failed:', err.message);
    });

// Enable CORS
app.use(cors({
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

app.use(express.json());

// Test route
app.get('/api/test', (req, res) => {
    res.json({ success: true, message: 'Server with REAL database is working!' });
});

// REAL register route - saves to MySQL
app.post('/api/auth/register', async (req, res) => {
    console.log('📝 REGISTER (saving to database):', req.body.email);

    try {
        const { email, password, first_name, last_name, phone } = req.body;

        // Check if user already exists
        const [existingUsers] = await db.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (existingUsers.length > 0) {
            console.log('❌ User already exists:', email);
            return res.status(400).json({
                success: false,
                message: 'Email already registered'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log('🔒 Password hashed for:', email);

        // Insert user into database
        const [result] = await db.execute(
            'INSERT INTO users (email, password, first_name, last_name, phone, role, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
            [email, hashedPassword, first_name, last_name, phone || null, 'customer']
        );

        const userId = result.insertId;
        console.log('💾 User saved to database with ID:', userId);

        // Generate token
        const token = jwt.sign(
            { userId, email, role: 'customer' },
            'your-secret-key',
            { expiresIn: '7d' }
        );

        console.log('✅ User registered successfully:', email);

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: {
                token,
                user: {
                    user_id: userId,
                    email,
                    first_name,
                    last_name,
                    phone,
                    role: 'customer'
                }
            }
        });
    } catch (error) {
        console.error('💥 Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed: ' + error.message
        });
    }
});

// REAL login route - checks MySQL
app.post('/api/auth/login', async (req, res) => {
    console.log('🔐 LOGIN (checking database):', req.body.email);

    try {
        const { email, password } = req.body;

        // Get user from database
        const [users] = await db.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            console.log('❌ User not found in database:', email);
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const user = users[0];
        console.log('👤 User found in database:', user.email, 'ID:', user.user_id);

        // Compare password
        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
            console.log('❌ Invalid password for:', email);
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        console.log('✅ Password verified for:', email);

        // Generate token
        const token = jwt.sign(
            { userId: user.user_id, email: user.email, role: user.role },
            'your-secret-key',
            { expiresIn: '7d' }
        );

        console.log('🎉 Login successful for:', email);

        // Remove password from response
        delete user.password;

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                token,
                user
            }
        });
    } catch (error) {
        console.error('💥 Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed: ' + error.message
        });
    }
});

// Show all users route (for testing)
app.get('/api/users', async (req, res) => {
    try {
        const [users] = await db.execute(
            'SELECT user_id, email, first_name, last_name, created_at FROM users'
        );

        console.log('📋 Retrieved', users.length, 'users from database');

        res.json({
            success: true,
            data: users
        });
    } catch (error) {
        console.error('💥 Error fetching users:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}); app.listen(PORT, () => {
    console.log(`✅ Server with REAL database running on http://localhost:${PORT}`);
    console.log(`✅ Test URL: http://localhost:${PORT}/api/test`);
    console.log(`✅ Users URL: http://localhost:${PORT}/api/users`);
});

process.on('SIGINT', () => {
    console.log('\n👋 Shutting down...');
    process.exit(0);
});