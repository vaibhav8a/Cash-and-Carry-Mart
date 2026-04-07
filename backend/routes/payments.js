const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// @desc    Create payment intent
// @route   POST /api/payments/create-intent
// @access  Private
router.post('/create-intent', authenticateToken, async (req, res) => {
  try {
    console.log('💳 Creating payment intent');
    console.log('💳 Request body:', req.body);

    const { order_id, payment_method } = req.body;
    const userId = req.user.user_id;

    // Validate required fields
    if (!order_id || !payment_method) {
      return res.status(400).json({
        success: false,
        message: 'Order ID and payment method are required'
      });
    }

    // Verify order belongs to user
    const orderCheck = await db.query(`
      SELECT order_id, total_amount, status 
      FROM orders 
      WHERE order_id = ? AND user_id = ?
    `, [order_id, userId]);

    if (!orderCheck || orderCheck.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const order = orderCheck[0];

    if (order.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be processed. Current status: ' + order.status
      });
    }

    // Create payment record
    const paymentResult = await db.query(`
      INSERT INTO payments (
        order_id,
        user_id,
        amount,
        payment_method,
        status,
        created_at
      ) VALUES (?, ?, ?, ?, 'pending', NOW())
    `, [order_id, userId, order.total_amount, payment_method]);

    const paymentId = paymentResult.insertId;

    console.log('💳 Payment intent created:', paymentId);

    res.status(201).json({
      success: true,
      message: 'Payment intent created successfully',
      data: {
        payment_id: paymentId,
        amount: order.total_amount,
        payment_method: payment_method,
        status: 'pending'
      }
    });

  } catch (error) {
    console.error('💳 Create payment intent error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment intent',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Confirm payment
// @route   POST /api/payments/confirm
// @access  Private
router.post('/confirm', authenticateToken, async (req, res) => {
  try {
    console.log('💳 Confirming payment');
    console.log('💳 Request body:', req.body);

    const { payment_id, gateway_response } = req.body;
    const userId = req.user.user_id;

    // Validate required fields
    if (!payment_id) {
      return res.status(400).json({
        success: false,
        message: 'Payment ID is required'
      });
    }

    // Get payment details
    const paymentCheck = await db.query(`
      SELECT p.*, o.order_id 
      FROM payments p
      JOIN orders o ON p.order_id = o.order_id
      WHERE p.payment_id = ? AND p.user_id = ?
    `, [payment_id, userId]);

    if (!paymentCheck || paymentCheck.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    const payment = paymentCheck[0];

    if (payment.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Payment already processed'
      });
    }

    // Start transaction
    await db.query('START TRANSACTION');

    try {
      // Update payment status
      await db.query(`
        UPDATE payments 
        SET 
          status = 'completed',
          gateway_response = ?,
          processed_at = NOW(),
          updated_at = NOW()
        WHERE payment_id = ?
      `, [JSON.stringify(gateway_response || {}), payment_id]);

      // Update order status
      await db.query(`
        UPDATE orders 
        SET 
          status = 'processing',
          updated_at = NOW()
        WHERE order_id = ?
      `, [payment.order_id]);

      // Commit transaction
      await db.query('COMMIT');

      console.log('💳 Payment confirmed successfully:', payment_id);

      res.json({
        success: true,
        message: 'Payment confirmed successfully',
        data: {
          payment_id: payment_id,
          status: 'completed',
          order_id: payment.order_id
        }
      });

    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    }

  } catch (error) {
    console.error('💳 Confirm payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to confirm payment',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Handle payment failure
// @route   POST /api/payments/failed
// @access  Private
router.post('/failed', authenticateToken, async (req, res) => {
  try {
    console.log('💳 Processing payment failure');

    const { payment_id, failure_reason } = req.body;
    const userId = req.user.user_id;

    if (!payment_id) {
      return res.status(400).json({
        success: false,
        message: 'Payment ID is required'
      });
    }

    // Update payment status
    await db.query(`
      UPDATE payments 
      SET 
        status = 'failed',
        failure_reason = ?,
        updated_at = NOW()
      WHERE payment_id = ? AND user_id = ?
    `, [failure_reason || 'Payment failed', payment_id, userId]);

    console.log('💳 Payment marked as failed:', payment_id);

    res.json({
      success: true,
      message: 'Payment failure recorded',
      data: {
        payment_id: payment_id,
        status: 'failed'
      }
    });

  } catch (error) {
    console.error('💳 Payment failure error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process payment failure',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get payment history
// @route   GET /api/payments
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    console.log('💳 Getting payment history for user:', req.user.user_id);

    const payments = await db.query(`
      SELECT 
        p.*,
        o.order_id,
        o.total_amount as order_amount
      FROM payments p
      JOIN orders o ON p.order_id = o.order_id
      WHERE p.user_id = ?
      ORDER BY p.created_at DESC
      LIMIT 50
    `, [req.user.user_id]);

    res.json({
      success: true,
      message: 'Payment history retrieved successfully',
      data: payments
    });

  } catch (error) {
    console.error('💳 Get payment history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get payment history',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;