const mysql = require('mysql2/promise');
require('dotenv').config();

const debugProducts = async () => {
  let connection;

  try {
    console.log('🔌 Connecting to database...');

    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3307,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'root',
      database: process.env.DB_NAME || 'cash_carry_mart'
    });

    console.log('✅ Connected successfully');

    // Check tables exist
    const [tables] = await connection.query('SHOW TABLES');
    console.log('📋 Tables:', tables.map(t => Object.values(t)[0]));

    // Check products count
    const [productCount] = await connection.query('SELECT COUNT(*) as count FROM products');
    console.log('📦 Total products:', productCount[0].count);

    if (productCount[0].count > 0) {
      // Test simple products query
      console.log('\n🧪 Testing simple products query...');
      const [simpleProducts] = await connection.query('SELECT product_id, product_name, price FROM products LIMIT 5');
      console.log('✅ Simple query result:', simpleProducts.length, 'products');
      simpleProducts.forEach(p => console.log(`   - ${p.product_name}: $${p.price}`));

      // Test complex query like in the API
      console.log('\n🧪 Testing complex products query...');
      try {
        const [complexProducts] = await connection.query(`
          SELECT 
            p.*,
            c.category_name,
            s.supplier_name,
            i.quantity_in_stock,
            COALESCE(AVG(pr.rating), 0) as avg_rating,
            COUNT(pr.review_id) as review_count
          FROM products p
          JOIN categories c ON p.category_id = c.category_id
          JOIN suppliers s ON p.supplier_id = s.supplier_id
          LEFT JOIN inventory i ON p.product_id = i.product_id
          LEFT JOIN product_reviews pr ON p.product_id = pr.product_id AND pr.is_approved = TRUE
          WHERE p.is_active = TRUE
          GROUP BY p.product_id
          ORDER BY p.created_at DESC
          LIMIT 8 OFFSET 0
        `);
        console.log('✅ Complex query result:', complexProducts.length, 'products');
        complexProducts.forEach(p => console.log(`   - ${p.product_name}: $${p.price} (Stock: ${p.quantity_in_stock})`));
      } catch (error) {
        console.log('❌ Complex query failed:', error.message);

        // Try without reviews join
        console.log('\n🧪 Testing without reviews...');
        const [noReviewsProducts] = await connection.query(`
          SELECT 
            p.*,
            c.category_name,
            s.supplier_name,
            i.quantity_in_stock
          FROM products p
          JOIN categories c ON p.category_id = c.category_id
          JOIN suppliers s ON p.supplier_id = s.supplier_id
          LEFT JOIN inventory i ON p.product_id = i.product_id
          WHERE p.is_active = TRUE
          ORDER BY p.created_at DESC
          LIMIT 8 OFFSET 0
        `);
        console.log('✅ Without reviews query result:', noReviewsProducts.length, 'products');
      }
    } else {
      console.log('❌ No products found. Let me add some...');

      // Add a simple product for testing
      await connection.query(`
        INSERT INTO products (product_name, description, category_id, supplier_id, sku, price, cost_price, is_active, is_featured) 
        VALUES ('Test Apple', 'Fresh red apple for testing', 1, 1, 'TEST001', 10.00, 8.00, TRUE, TRUE)
      `);

      const productId = connection.lastInsertId || 1;

      // Add inventory
      await connection.query(`
        INSERT INTO inventory (product_id, quantity_in_stock, minimum_stock_level, reorder_point) 
        VALUES (?, 100, 10, 20)
      `, [productId]);

      console.log('✅ Test product added');
    }

    // Check categories
    const [categoryCount] = await connection.query('SELECT COUNT(*) as count FROM categories');
    console.log('\n📂 Total categories:', categoryCount[0].count);

    // Check suppliers
    const [supplierCount] = await connection.query('SELECT COUNT(*) as count FROM suppliers');
    console.log('🏢 Total suppliers:', supplierCount[0].count);

    // Check inventory
    const [inventoryCount] = await connection.query('SELECT COUNT(*) as count FROM inventory');
    console.log('📊 Total inventory records:', inventoryCount[0].count);

  } catch (error) {
    console.error('❌ Debug failed:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

debugProducts();