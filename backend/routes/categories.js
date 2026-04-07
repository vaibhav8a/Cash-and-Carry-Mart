const express = require('express');
const router = express.Router();
const db = require('../config/database');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
router.get('/', async (req, res) => {
  try {
    console.log('📂 Getting categories list');

    const categories = await db.query(`
      SELECT 
        c.*,
        COUNT(p.product_id) as product_count
      FROM categories c
      LEFT JOIN products p ON c.category_id = p.category_id AND p.is_active = true
      WHERE c.is_active = true
      GROUP BY c.category_id
      ORDER BY c.category_name ASC
    `);

    console.log(`📂 Retrieved ${categories.length} categories`);

    res.json({
      success: true,
      message: 'Categories retrieved successfully',
      data: categories
    });

  } catch (error) {
    console.error('📂 Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve categories',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get single category by ID
// @route   GET /api/categories/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const categoryId = req.params.id;

    console.log('📂 Getting category details for:', categoryId);

    const categories = await db.query(`
      SELECT 
        c.*,
        COUNT(p.product_id) as product_count
      FROM categories c
      LEFT JOIN products p ON c.category_id = p.category_id AND p.is_active = true
      WHERE c.category_id = ? AND c.is_active = true
      GROUP BY c.category_id
    `, [categoryId]);

    if (!categories || categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    console.log('📂 Category details retrieved successfully');

    res.json({
      success: true,
      message: 'Category details retrieved successfully',
      data: categories[0]
    });

  } catch (error) {
    console.error('📂 Get category details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve category details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get products by category
// @route   GET /api/categories/:id/products
// @access  Public
router.get('/:id/products', async (req, res) => {
  try {
    const categoryId = req.params.id;
    const { page = 1, limit = 12, sort = 'created_at', order = 'DESC' } = req.query;
    const offset = (page - 1) * limit;

    console.log('📂 Getting products for category:', categoryId);

    // Validate sort field
    const validSortFields = ['product_name', 'price', 'created_at'];
    const sortField = validSortFields.includes(sort) ? sort : 'created_at';
    const sortOrder = ['ASC', 'DESC'].includes(order.toUpperCase()) ? order.toUpperCase() : 'DESC';

    const products = await db.query(`
      SELECT 
        p.*,
        c.category_name,
        i.quantity_in_stock,
        COALESCE(AVG(pr.rating), 0) as avg_rating,
        COUNT(pr.review_id) as review_count
      FROM products p
      JOIN categories c ON p.category_id = c.category_id
      LEFT JOIN inventory i ON p.product_id = i.product_id
      LEFT JOIN product_reviews pr ON p.product_id = pr.product_id
      WHERE p.category_id = ? AND p.is_active = true
      GROUP BY p.product_id
      ORDER BY ${sortField} ${sortOrder}
      LIMIT ? OFFSET ?
    `, [categoryId, parseInt(limit), parseInt(offset)]);

    // Get total count for pagination
    const totalResult = await db.query(`
      SELECT COUNT(*) as total
      FROM products
      WHERE category_id = ? AND is_active = true
    `, [categoryId]);

    const total = totalResult[0]?.total || 0;
    const totalPages = Math.ceil(total / limit);

    console.log(`📂 Retrieved ${products.length} products for category`);

    res.json({
      success: true,
      message: 'Category products retrieved successfully',
      data: {
        products,
        pagination: {
          current_page: parseInt(page),
          total_pages: totalPages,
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('📂 Get category products error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve category products',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;