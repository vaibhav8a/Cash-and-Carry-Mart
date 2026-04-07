const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

// @desc    Get featured products
// @route   GET /api/products/featured/list
// @access  Public
router.get('/featured/list', async (req, res) => {
  try {
    console.log('🛍️ Getting featured products');

    const { limit = 8 } = req.query;

    const products = await db.query(`
      SELECT 
        p.*,
        c.category_name,
        i.quantity_in_stock,
        COALESCE(AVG(pr.rating), 0) as avg_rating,
        COUNT(pr.review_id) as review_count
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.category_id
      LEFT JOIN inventory i ON p.product_id = i.product_id
      LEFT JOIN product_reviews pr ON p.product_id = pr.product_id
      WHERE p.is_featured = true AND p.is_active = true
      GROUP BY p.product_id
      ORDER BY p.created_at DESC
      LIMIT ?
    `, [parseInt(limit)]);

    console.log(`🛍️ Retrieved ${products.length} featured products`);

    res.json({
      success: true,
      message: 'Featured products retrieved successfully',
      data: products
    });

  } catch (error) {
    console.error('🛍️ Get featured products error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve featured products',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get top rated products
// @route   GET /api/products/top-rated/list
// @access  Public
router.get('/top-rated/list', async (req, res) => {
  try {
    console.log('🛍️ Getting top rated products');

    const { limit = 8 } = req.query;

    const products = await db.query(`
      SELECT 
        p.*,
        c.category_name,
        i.quantity_in_stock,
        COALESCE(AVG(pr.rating), 0) as avg_rating,
        COUNT(pr.review_id) as review_count
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.category_id
      LEFT JOIN inventory i ON p.product_id = i.product_id
      LEFT JOIN product_reviews pr ON p.product_id = pr.product_id
      WHERE p.is_active = true
      GROUP BY p.product_id
      HAVING avg_rating > 0
      ORDER BY avg_rating DESC, review_count DESC
      LIMIT ?
    `, [parseInt(limit)]);

    console.log(`🛍️ Retrieved ${products.length} top rated products`);

    res.json({
      success: true,
      message: 'Top rated products retrieved successfully',
      data: products
    });

  } catch (error) {
    console.error('🛍️ Get top rated products error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve top rated products',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get all products with filters
// @route   GET /api/products
// @access  Public
router.get('/', async (req, res) => {
  try {
    console.log('🛍️ Products request with query:', req.query);

    const {
      page = 1,
      limit = 12,
      category,
      search,
      sort = 'created_at',
      order = 'DESC',
      min_price,
      max_price,
      featured
    } = req.query;

    const offset = (page - 1) * limit;

    // Build WHERE conditions
    let whereConditions = ['p.is_active = true'];
    let queryParams = [];

    if (category && category !== 'all') {
      whereConditions.push('c.category_name = ?');
      queryParams.push(category);
    }

    if (search) {
      whereConditions.push('(p.product_name LIKE ? OR p.description LIKE ?)');
      const searchPattern = `%${search}%`;
      queryParams.push(searchPattern, searchPattern);
    }

    if (min_price) {
      whereConditions.push('p.price >= ?');
      queryParams.push(parseFloat(min_price));
    }

    if (max_price) {
      whereConditions.push('p.price <= ?');
      queryParams.push(parseFloat(max_price));
    }

    if (featured === 'true') {
      whereConditions.push('p.is_featured = true');
    }

    const whereClause = whereConditions.length > 0
      ? `WHERE ${whereConditions.join(' AND ')}`
      : '';

    // Validate sort field
    const validSortFields = ['product_name', 'price', 'created_at', 'avg_rating'];
    const sortField = validSortFields.includes(sort) ? sort : 'created_at';
    const sortOrder = ['ASC', 'DESC'].includes(order.toUpperCase()) ? order.toUpperCase() : 'DESC';

    // Get products with pagination
    const products = await db.query(`
      SELECT 
        p.*,
        c.category_name,
        s.supplier_name,
        i.quantity_in_stock,
        COALESCE(AVG(pr.rating), 0) as avg_rating,
        COUNT(pr.review_id) as review_count
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.category_id
      LEFT JOIN suppliers s ON p.supplier_id = s.supplier_id
      LEFT JOIN inventory i ON p.product_id = i.product_id
      LEFT JOIN product_reviews pr ON p.product_id = pr.product_id
      ${whereClause}
      GROUP BY p.product_id
      ORDER BY ${sortField} ${sortOrder}
      LIMIT ? OFFSET ?
    `, [...queryParams, parseInt(limit), parseInt(offset)]);

    // Get total count for pagination
    const totalResult = await db.query(`
      SELECT COUNT(DISTINCT p.product_id) as total
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.category_id
      ${whereClause}
    `, queryParams);

    const total = totalResult[0]?.total || 0;
    const totalPages = Math.ceil(total / limit);

    console.log(`🛍️ Retrieved ${products.length} products`);

    res.json({
      success: true,
      message: 'Products retrieved successfully',
      data: {
        products,
        pagination: {
          current_page: parseInt(page),
          total_pages: totalPages,
          total_items: total,
          items_per_page: parseInt(limit)
        },
        filters: {
          category,
          search,
          sort: sortField,
          order: sortOrder,
          min_price,
          max_price,
          featured
        }
      }
    });

  } catch (error) {
    console.error('🛍️ Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve products',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get single product by ID (MUST BE AFTER OTHER ROUTES)
// @route   GET /api/products/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const productId = req.params.id;

    // Validate productId is a number
    if (!productId || isNaN(productId) || parseInt(productId) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      });
    }

    const productIdInt = parseInt(productId);

    // Get product details with simplified query first
    const products = await db.query(`
      SELECT 
        p.*,
        COALESCE(c.category_name, 'Uncategorized') as category_name,
        COALESCE(i.quantity_in_stock, 0) as quantity_in_stock
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.category_id
      LEFT JOIN inventory i ON p.product_id = i.product_id
      WHERE p.product_id = ? AND p.is_active = true
    `, [productIdInt]);

    if (!products || products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const product = products[0];

    // Add default values for optional fields
    product.avg_rating = 0;
    product.review_count = 0;
    product.reviews = [];
    product.related_products = [];
    product.supplier_name = null;
    product.supplier_email = null;
    product.reorder_level = 0;

    res.json({
      success: true,
      message: 'Product details retrieved successfully',
      data: product
    });

  } catch (error) {
    console.error('Get product details error:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve product details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
}); module.exports = router;