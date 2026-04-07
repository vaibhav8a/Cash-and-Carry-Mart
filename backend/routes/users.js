const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// @desc    Get all users
// @route   GET /api/users
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    console.log('👥 Getting users list');

    const users = await db.query(`
      SELECT 
        user_id, username, email, first_name, last_name,
        user_type, is_active, created_at
      FROM users
      WHERE is_active = true
      ORDER BY created_at DESC
      LIMIT 50
    `);

    res.json({
      success: true,
      message: 'Users retrieved successfully',
      data: users
    });

  } catch (error) {
    console.error('👥 Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve users',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.params.id;

    console.log('👥 Getting user details for:', userId);

    // Check if user is requesting their own data or is admin
    if (req.user.user_type !== 'admin' && req.user.user_id != userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own profile.'
      });
    }

    const users = await db.query(`
      SELECT 
        user_id, username, email, first_name, last_name,
        phone, address, city, state, zip_code, user_type,
        is_active, created_at, last_login
      FROM users 
      WHERE user_id = ?
    `, [userId]);

    if (!users || users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User details retrieved successfully',
      data: users[0]
    });

  } catch (error) {
    console.error('👥 Get user details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;