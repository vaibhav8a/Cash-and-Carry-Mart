const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    console.log('🛒 Getting cart for user:', req.user.user_id);

    const cartItems = await db.query(`
      SELECT 
        sc.cart_id,
        sc.product_id,
        sc.quantity,
        sc.created_at,
        p.product_name,
        p.price,
        p.image_url,
        p.discount_percentage,
        (sc.quantity * p.price) as item_total,
        (sc.quantity * p.price * (1 - COALESCE(p.discount_percentage, 0) / 100)) as discounted_total,
        i.quantity_in_stock,
        c.category_name
      FROM shopping_cart sc
      JOIN products p ON sc.product_id = p.product_id
      JOIN inventory i ON p.product_id = i.product_id
      LEFT JOIN categories c ON p.category_id = c.category_id
      WHERE sc.user_id = ?
      ORDER BY sc.created_at DESC
    `, [req.user.user_id]);

    // Calculate totals
    const subtotal = cartItems.reduce((sum, item) => sum + parseFloat(item.item_total), 0);
    const discount = cartItems.reduce((sum, item) => sum + (parseFloat(item.item_total) - parseFloat(item.discounted_total)), 0);
    const totalAmount = subtotal - discount;

    const summary = {
      items_count: cartItems.length,
      total_quantity: cartItems.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: subtotal,
      discount_amount: discount,
      total_amount: totalAmount
    };

    console.log(`🛒 Found ${cartItems.length} items in cart`);

    res.json({
      success: true,
      message: 'Cart retrieved successfully',
      data: {
        items: cartItems,
        summary: summary
      }
    });

  } catch (error) {
    console.error('🛒 Get cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve cart',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
router.post('/', authenticateToken, async (req, res) => {
  try {
    console.log('🛒 Adding item to cart for user:', req.user.user_id);
    console.log('🛒 Item data:', req.body);

    const { product_id, quantity = 1 } = req.body;
    const userId = req.user.user_id;

    // Validate required fields
    if (!product_id) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    // Validate quantity
    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be at least 1'
      });
    }

    // Check if product exists and get stock
    const productResult = await db.query(`
      SELECT 
        p.product_id, 
        p.product_name, 
        p.price,
        i.quantity_in_stock
      FROM products p
      JOIN inventory i ON p.product_id = i.product_id
      WHERE p.product_id = ?
    `, [product_id]);

    if (!productResult || productResult.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const product = productResult[0];

    // Check stock availability
    if (quantity > product.quantity_in_stock) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${product.quantity_in_stock}, Requested: ${quantity}`
      });
    }

    // Check if item already exists in cart
    const existingItem = await db.query(`
      SELECT cart_id, quantity 
      FROM shopping_cart 
      WHERE user_id = ? AND product_id = ?
    `, [userId, product_id]);

    if (existingItem.length > 0) {
      // Update existing item
      const newQuantity = existingItem[0].quantity + quantity;

      // Check total quantity against stock
      if (newQuantity > product.quantity_in_stock) {
        return res.status(400).json({
          success: false,
          message: `Cannot add ${quantity} more. Current: ${existingItem[0].quantity}, Available: ${product.quantity_in_stock}`
        });
      }

      await db.query(`
        UPDATE shopping_cart 
        SET quantity = ?, updated_at = NOW()
        WHERE cart_id = ?
      `, [newQuantity, existingItem[0].cart_id]);

      console.log('🛒 Updated existing cart item');

    } else {
      // Add new item to cart
      await db.query(`
        INSERT INTO shopping_cart (user_id, product_id, quantity, created_at)
        VALUES (?, ?, ?, NOW())
      `, [userId, product_id, quantity]);

      console.log('🛒 Added new item to cart');
    }

    // Get updated cart count
    const cartCount = await db.query(`
      SELECT SUM(quantity) as total_items
      FROM shopping_cart 
      WHERE user_id = ?
    `, [userId]);

    res.status(201).json({
      success: true,
      message: 'Item added to cart successfully',
      data: {
        product_id: product_id,
        quantity: quantity,
        cart_count: cartCount[0]?.total_items || 0
      }
    });

  } catch (error) {
    console.error('🛒 Add to cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add item to cart',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/:id
// @access  Private
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const cartId = req.params.id;
    const { quantity } = req.body;
    const userId = req.user.user_id;

    console.log('🛒 Updating cart item:', cartId, 'quantity:', quantity);

    // Validate quantity
    if (!quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be at least 1'
      });
    }

    // Check if cart item exists and belongs to user
    const cartItem = await db.query(`
      SELECT 
        sc.cart_id, 
        sc.product_id, 
        sc.quantity,
        i.quantity_in_stock,
        p.product_name
      FROM shopping_cart sc
      JOIN products p ON sc.product_id = p.product_id
      JOIN inventory i ON p.product_id = i.product_id
      WHERE sc.cart_id = ? AND sc.user_id = ?
    `, [cartId, userId]);

    if (!cartItem || cartItem.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found'
      });
    }

    const item = cartItem[0];

    // Check stock availability
    if (quantity > item.quantity_in_stock) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${item.quantity_in_stock}, Requested: ${quantity}`
      });
    }

    // Update cart item
    await db.query(`
      UPDATE shopping_cart 
      SET quantity = ?, updated_at = NOW()
      WHERE cart_id = ?
    `, [quantity, cartId]);

    console.log('🛒 Cart item updated successfully');

    res.json({
      success: true,
      message: 'Cart item updated successfully',
      data: {
        cart_id: cartId,
        quantity: quantity
      }
    });

  } catch (error) {
    console.error('🛒 Update cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update cart item',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:id
// @access  Private
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const cartId = req.params.id;
    const userId = req.user.user_id;

    console.log('🛒 Removing cart item:', cartId);

    // Check if cart item exists and belongs to user
    const cartItem = await db.query(`
      SELECT cart_id, product_id
      FROM shopping_cart 
      WHERE cart_id = ? AND user_id = ?
    `, [cartId, userId]);

    if (!cartItem || cartItem.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found'
      });
    }

    // Remove item from cart
    await db.query(`
      DELETE FROM shopping_cart 
      WHERE cart_id = ?
    `, [cartId]);

    // Get updated cart count
    const cartCount = await db.query(`
      SELECT SUM(quantity) as total_items
      FROM shopping_cart 
      WHERE user_id = ?
    `, [userId]);

    console.log('🛒 Cart item removed successfully');

    res.json({
      success: true,
      message: 'Item removed from cart successfully',
      data: {
        cart_id: cartId,
        cart_count: cartCount[0]?.total_items || 0
      }
    });

  } catch (error) {
    console.error('🛒 Remove from cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove item from cart',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Clear user cart
// @route   DELETE /api/cart
// @access  Private
router.delete('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.user_id;

    console.log('🛒 Clearing cart for user:', userId);

    // Remove all items from user's cart
    const result = await db.query(`
      DELETE FROM shopping_cart 
      WHERE user_id = ?
    `, [userId]);

    console.log(`🛒 Cleared ${result.affectedRows} items from cart`);

    res.json({
      success: true,
      message: 'Cart cleared successfully',
      data: {
        cleared_items: result.affectedRows
      }
    });

  } catch (error) {
    console.error('🛒 Clear cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear cart',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get cart item count
// @route   GET /api/cart/count
// @access  Private
router.get('/count', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.user_id;

    const result = await db.query(`
      SELECT 
        COUNT(*) as items_count,
        COALESCE(SUM(quantity), 0) as total_quantity
      FROM shopping_cart 
      WHERE user_id = ?
    `, [userId]);

    res.json({
      success: true,
      message: 'Cart count retrieved successfully',
      data: result[0]
    });

  } catch (error) {
    console.error('🛒 Get cart count error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get cart count',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;