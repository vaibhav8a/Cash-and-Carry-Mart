const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5001; // Changed from 5000 to avoid ControlCenter conflict

// Enable CORS for all routes
app.use(cors({
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
})); app.use(express.json());

console.log('Starting server...');

// Test route
app.get('/api/test', (req, res) => {
    res.json({ success: true, message: 'Server is working!' });
});

// Simple register route for testing
app.post('/api/auth/register', (req, res) => {
    console.log('Register request received:', req.body);
    res.json({
        success: true,
        message: 'Registration successful',
        data: {
            token: 'fake-token-123',
            user: {
                user_id: 1,
                email: req.body.email,
                first_name: req.body.first_name,
                last_name: req.body.last_name,
                role: 'customer'
            }
        }
    });
});

// Simple login route for testing
app.post('/api/auth/login', (req, res) => {
    console.log('Login request received:', req.body);
    res.json({
        success: true,
        message: 'Login successful',
        data: {
            token: 'fake-token-123',
            user: {
                user_id: 1,
                email: req.body.email,
                first_name: 'Test',
                last_name: 'User',
                role: 'customer'
            }
        }
    });
});

app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`✅ Test URL: http://localhost:${PORT}/api/test`);
});

process.on('SIGINT', () => {
    console.log('\nShutting down...');
    process.exit(0);
});