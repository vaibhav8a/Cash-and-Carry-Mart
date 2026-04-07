const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Simple test route
router.get('/health', async (req, res) => {
  try {
    // Test database connection
    await db.query('SELECT 1 as test');

    res.json({
      success: true,
      message: 'Server is healthy',
      timestamp: new Date().toISOString(),
      database: 'connected'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Database connection failed',
      error: error.message
    });
  }
});

// Test database connection
router.get('/db-test', async (req, res) => {
  try {
    const result = await db.query('SELECT COUNT(*) as count FROM users');
    res.json({
      success: true,
      message: 'Database test successful',
      user_count: result[0]?.count || 0
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Database test failed',
      error: error.message
    });
  }
});

module.exports = router;