const mysql = require('mysql2/promise');
require('dotenv').config();

const resetDatabase = async () => {
  let connection;

  try {
    console.log('🔌 Connecting to MySQL...');

    // Connect to MySQL
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3307,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'root'
    });

    console.log('✅ Connected to MySQL successfully');

    // Drop and recreate database
    console.log('🗑️  Dropping existing database...');
    await connection.query(`DROP DATABASE IF EXISTS ${process.env.DB_NAME || 'cash_carry_mart'}`);

    console.log('🆕 Creating fresh database...');
    await connection.query(`CREATE DATABASE ${process.env.DB_NAME || 'cash_carry_mart'}`);
    await connection.query(`USE ${process.env.DB_NAME || 'cash_carry_mart'}`);

    // Create basic tables first
    console.log('📋 Creating basic tables...');

    // Categories
    await connection.query(`
      CREATE TABLE categories (
        category_id INT PRIMARY KEY AUTO_INCREMENT,
        category_name VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        image_url VARCHAR(255),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Suppliers
    await connection.query(`
      CREATE TABLE suppliers (
        supplier_id INT PRIMARY KEY AUTO_INCREMENT,
        supplier_name VARCHAR(150) NOT NULL,
        contact_person VARCHAR(100),
        email VARCHAR(100) UNIQUE,
        phone VARCHAR(20),
        address TEXT,
        city VARCHAR(50),
        state VARCHAR(50),
        zip_code VARCHAR(10),
        is_active BOOLEAN DEFAULT TRUE,
        rating DECIMAL(3,2) DEFAULT 0.00,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Users
    await connection.query(`
      CREATE TABLE users (
        user_id INT PRIMARY KEY AUTO_INCREMENT,
        username VARCHAR(50) NOT NULL UNIQUE,
        email VARCHAR(100) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        first_name VARCHAR(50) NOT NULL,
        last_name VARCHAR(50) NOT NULL,
        phone VARCHAR(20),
        address TEXT,
        city VARCHAR(50),
        state VARCHAR(50),
        zip_code VARCHAR(10),
        user_type ENUM('admin', 'customer', 'staff') DEFAULT 'customer',
        is_active BOOLEAN DEFAULT TRUE,
        email_verified BOOLEAN DEFAULT FALSE,
        last_login TIMESTAMP NULL,
        failed_login_attempts INT DEFAULT 0,
        locked_until TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Products
    await connection.query(`
      CREATE TABLE products (
        product_id INT PRIMARY KEY AUTO_INCREMENT,
        product_name VARCHAR(200) NOT NULL,
        description TEXT,
        category_id INT NOT NULL,
        supplier_id INT NOT NULL,
        sku VARCHAR(50) NOT NULL UNIQUE,
        barcode VARCHAR(50) UNIQUE,
        price DECIMAL(10,2) NOT NULL,
        cost_price DECIMAL(10,2) NOT NULL,
        discount_percentage DECIMAL(5,2) DEFAULT 0.00,
        weight DECIMAL(8,3),
        image_url VARCHAR(255),
        is_active BOOLEAN DEFAULT TRUE,
        is_featured BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories(category_id),
        FOREIGN KEY (supplier_id) REFERENCES suppliers(supplier_id)
      )
    `);

    // Inventory
    await connection.query(`
      CREATE TABLE inventory (
        inventory_id INT PRIMARY KEY AUTO_INCREMENT,
        product_id INT NOT NULL UNIQUE,
        quantity_in_stock INT NOT NULL DEFAULT 0,
        minimum_stock_level INT NOT NULL DEFAULT 10,
        maximum_stock_level INT NOT NULL DEFAULT 1000,
        reorder_point INT NOT NULL DEFAULT 20,
        location VARCHAR(20),
        last_restocked DATE,
        last_sold DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
      )
    `);

    // Shopping cart
    await connection.query(`
      CREATE TABLE shopping_cart (
        cart_id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
        UNIQUE KEY unique_user_product (user_id, product_id)
      )
    `);

    // Product reviews
    await connection.query(`
      CREATE TABLE product_reviews (
        review_id INT PRIMARY KEY AUTO_INCREMENT,
        product_id INT NOT NULL,
        user_id INT NOT NULL,
        rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
        review_text TEXT,
        is_verified_purchase BOOLEAN DEFAULT FALSE,
        is_approved BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
      )
    `);

    // Wishlists
    await connection.query(`
      CREATE TABLE wishlists (
        wishlist_id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        product_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
        UNIQUE KEY unique_user_product_wishlist (user_id, product_id)
      )
    `);

    console.log('✅ Tables created successfully');

    // Insert sample data
    console.log('🌱 Inserting sample data...');

    // Categories
    await connection.query(`
      INSERT INTO categories (category_name, description, image_url) VALUES
      ('Fruits & Vegetables', 'Fresh fruits and vegetables', '/images/categories/fruits-vegetables.jpg'),
      ('Dairy & Eggs', 'Milk, cheese, yogurt and eggs', '/images/categories/dairy-eggs.jpg'),
      ('Meat & Seafood', 'Fresh meat and seafood products', '/images/categories/meat-seafood.jpg'),
      ('Bakery', 'Fresh bread, cakes and bakery items', '/images/categories/bakery.jpg'),
      ('Pantry Staples', 'Rice, dal, oil and cooking essentials', '/images/categories/pantry.jpg'),
      ('Snacks & Beverages', 'Chips, cookies, soft drinks', '/images/categories/snacks-beverages.jpg'),
      ('Personal Care', 'Soaps, shampoos and hygiene products', '/images/categories/personal-care.jpg'),
      ('Household Items', 'Cleaning supplies and home essentials', '/images/categories/household.jpg')
    `);

    // Suppliers
    await connection.query(`
      INSERT INTO suppliers (supplier_name, contact_person, email, phone, address, city, state, zip_code) VALUES
      ('Fresh Farm Co.', 'Rajesh Kumar', 'rajesh@freshfarm.com', '9876543210', '123 Farm Road', 'Mumbai', 'Maharashtra', '400001'),
      ('Dairy Products Ltd.', 'Priya Sharma', 'priya@dairyproducts.com', '9876543211', '456 Dairy Street', 'Delhi', 'Delhi', '110001'),
      ('Ocean Fresh Seafood', 'Amit Patel', 'amit@oceanfresh.com', '9876543212', '789 Marine Drive', 'Chennai', 'Tamil Nadu', '600001'),
      ('Bakery Supreme', 'Sunita Singh', 'sunita@bakerysupreme.com', '9876543213', '321 Baker Lane', 'Pune', 'Maharashtra', '411001')
    `);

    // Admin user
    await connection.query(`
      INSERT INTO users (username, email, password_hash, first_name, last_name, phone, user_type) VALUES
      ('admin', 'admin@cashcarry.com', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'System', 'Administrator', '9999999999', 'admin')
    `);

    // Products
    await connection.query(`
      INSERT INTO products (product_name, description, category_id, supplier_id, sku, barcode, price, cost_price, weight, image_url, is_featured) VALUES
      ('Fresh Bananas', 'Sweet and ripe bananas, 1 dozen', 1, 1, 'FV001', '1234567890123', 45.00, 35.00, 2.000, '/images/products/bananas.jpg', TRUE),
      ('Red Apples', 'Crisp red apples, 1 kg', 1, 1, 'FV002', '1234567890124', 120.00, 90.00, 1.000, '/images/products/red-apples.jpg', TRUE),
      ('Fresh Tomatoes', 'Ripe tomatoes, 1 kg', 1, 1, 'FV003', '1234567890125', 40.00, 30.00, 1.000, '/images/products/tomatoes.jpg', FALSE),
      ('Green Spinach', 'Fresh green spinach leaves, 500g', 1, 1, 'FV004', '1234567890126', 25.00, 18.00, 0.500, '/images/products/spinach.jpg', FALSE),
      ('Fresh Potatoes', 'Fresh potatoes, 2 kg', 1, 1, 'FV005', '1234567890127', 60.00, 45.00, 2.000, '/images/products/potatoes.jpg', FALSE),
      ('Full Cream Milk', 'Fresh full cream milk, 1 liter', 2, 2, 'DE001', '2234567890123', 55.00, 45.00, 1.030, '/images/products/milk.jpg', TRUE),
      ('Fresh Eggs', 'Farm fresh eggs, 12 pieces', 2, 2, 'DE002', '2234567890124', 85.00, 70.00, 0.720, '/images/products/eggs.jpg', FALSE),
      ('Paneer', 'Fresh cottage cheese, 200g', 2, 2, 'DE003', '2234567890125', 80.00, 65.00, 0.200, '/images/products/paneer.jpg', TRUE),
      ('Greek Yogurt', 'Thick greek yogurt, 400g', 2, 2, 'DE004', '2234567890126', 120.00, 95.00, 0.400, '/images/products/yogurt.jpg', FALSE),
      ('Butter', 'Salted butter, 100g', 2, 2, 'DE005', '2234567890127', 65.00, 50.00, 0.100, '/images/products/butter.jpg', FALSE),
      ('Chicken Breast', 'Boneless chicken breast, 500g', 3, 3, 'MS001', '3234567890123', 180.00, 140.00, 0.500, '/images/products/chicken-breast.jpg', TRUE),
      ('Fresh Prawns', 'Large fresh prawns, 250g', 3, 3, 'MS002', '3234567890124', 320.00, 250.00, 0.250, '/images/products/prawns.jpg', FALSE),
      ('Fish Fillets', 'Fresh fish fillets, 500g', 3, 3, 'MS003', '3234567890125', 280.00, 220.00, 0.500, '/images/products/fish-fillets.jpg', FALSE),
      ('White Bread', 'Fresh white bread loaf', 4, 4, 'BK001', '4234567890123', 35.00, 25.00, 0.400, '/images/products/white-bread.jpg', FALSE),
      ('Chocolate Cake', 'Rich chocolate cake, 500g', 4, 4, 'BK002', '4234567890124', 250.00, 180.00, 0.500, '/images/products/chocolate-cake.jpg', TRUE),
      ('Dinner Rolls', 'Soft dinner rolls, 6 pieces', 4, 4, 'BK003', '4234567890125', 45.00, 32.00, 0.300, '/images/products/dinner-rolls.jpg', FALSE)
    `);

    // Inventory
    await connection.query(`
      INSERT INTO inventory (product_id, quantity_in_stock, minimum_stock_level, maximum_stock_level, reorder_point, location) VALUES
      (1, 150, 20, 500, 50, 'A1-01'), (2, 200, 15, 400, 40, 'A1-02'), (3, 180, 25, 600, 60, 'A1-03'),
      (4, 100, 10, 300, 25, 'A1-04'), (5, 250, 30, 800, 80, 'A1-05'), (6, 300, 40, 1000, 100, 'B1-01'),
      (7, 120, 15, 400, 35, 'B1-02'), (8, 80, 10, 200, 25, 'B1-03'), (9, 150, 20, 500, 50, 'B1-04'),
      (10, 200, 25, 600, 60, 'B1-05'), (11, 90, 12, 300, 30, 'C1-01'), (12, 60, 8, 200, 20, 'C1-02'),
      (13, 75, 10, 250, 25, 'C1-03'), (14, 180, 20, 600, 50, 'D1-01'), (15, 220, 25, 700, 70, 'D1-02'),
      (16, 140, 18, 500, 45, 'D1-03')
    `);

    console.log('✅ Sample data inserted successfully');

    // Verify setup
    const [categoryCount] = await connection.query('SELECT COUNT(*) as count FROM categories');
    const [productCount] = await connection.query('SELECT COUNT(*) as count FROM products');
    const [userCount] = await connection.query('SELECT COUNT(*) as count FROM users');

    console.log(`📊 Database Statistics:`);
    console.log(`   - Categories: ${categoryCount[0].count}`);
    console.log(`   - Products: ${productCount[0].count}`);
    console.log(`   - Users: ${userCount[0].count}`);

    console.log('\n🎉 Database reset completed successfully!');
    console.log('🚀 You can now start the server with: npm run dev');

  } catch (error) {
    console.error('❌ Database reset failed:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

// Run reset if called directly
if (require.main === module) {
  resetDatabase();
}

module.exports = resetDatabase;