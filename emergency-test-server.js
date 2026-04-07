// EMERGENCY STANDALONE TEST SERVER
// Run this with: node emergency-test-server.js

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5002; // Different port to avoid conflicts

// Basic middleware
app.use(cors());
app.use(express.json());

// Test endpoint
app.get('/health', (req, res) => {
    console.log('🏥 Health check hit');
    res.json({ success: true, message: 'Emergency server working' });
});

// Orders test endpoint
app.post('/api/orders', (req, res) => {
    console.log('🔥 EMERGENCY ORDERS ENDPOINT HIT');
    console.log('Body:', req.body);
    console.log('Headers:', req.headers);

    res.json({
        success: true,
        message: 'Emergency orders endpoint working!',
        data: {
            order_id: 99999,
            order_number: 'EMERGENCY_' + Date.now(),
            total_amount: 100,
            status: 'pending'
        }
    });
});

app.listen(PORT, () => {
    console.log(`🚨 Emergency test server running on port ${PORT}`);
    console.log(`Test with: http://localhost:${PORT}/health`);
});