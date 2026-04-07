-- Create Database Schema for Cash & Carry Mart System
-- Advanced schema with procedures, triggers, functions and optimizations

CREATE DATABASE IF NOT EXISTS cash_carry_mart;
USE cash_carry_mart;

-- Enable event scheduler for automated tasks
SET GLOBAL event_scheduler = ON;

-- Categories table
CREATE TABLE categories (
    category_id INT PRIMARY KEY AUTO_INCREMENT,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category_name (category_name),
    INDEX idx_active (is_active)
);

-- Suppliers table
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
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_supplier_name (supplier_name),
    INDEX idx_email (email),
    INDEX idx_rating (rating)
);

-- Users table with enhanced security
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
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_user_type (user_type),
    INDEX idx_last_login (last_login)
);

-- Products table with enhanced features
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
    dimensions VARCHAR(50),
    image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    tags JSON,
    nutrition_info JSON,
    expiry_days INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE RESTRICT,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(supplier_id) ON DELETE RESTRICT,
    INDEX idx_product_name (product_name),
    INDEX idx_sku (sku),
    INDEX idx_barcode (barcode),
    INDEX idx_price (price),
    INDEX idx_category (category_id),
    INDEX idx_supplier (supplier_id),
    INDEX idx_active (is_active),
    INDEX idx_featured (is_featured),
    FULLTEXT idx_product_search (product_name, description)
);

-- Inventory table with advanced tracking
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
    total_sold INT DEFAULT 0,
    total_purchased INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    INDEX idx_stock_level (quantity_in_stock),
    INDEX idx_reorder (reorder_point),
    INDEX idx_location (location)
);

-- Orders table with comprehensive tracking
CREATE TABLE orders (
    order_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    order_number VARCHAR(20) NOT NULL UNIQUE,
    order_status ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned') DEFAULT 'pending',
    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    tax_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    shipping_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    final_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    coupon_code VARCHAR(50),
    shipping_address TEXT NOT NULL,
    billing_address TEXT NOT NULL,
    estimated_delivery DATE,
    actual_delivery DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE RESTRICT,
    INDEX idx_order_number (order_number),
    INDEX idx_user_id (user_id),
    INDEX idx_status (order_status),
    INDEX idx_created_at (created_at)
);

-- Order items table
CREATE TABLE order_items (
    order_item_id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE RESTRICT,
    INDEX idx_order_id (order_id),
    INDEX idx_product_id (product_id)
);

-- Payments table
CREATE TABLE payments (
    payment_id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    payment_method ENUM('credit_card', 'debit_card', 'upi', 'net_banking', 'cash_on_delivery', 'wallet') NOT NULL,
    payment_status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    amount DECIMAL(10,2) NOT NULL,
    transaction_id VARCHAR(100),
    payment_gateway VARCHAR(50),
    gateway_response JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE RESTRICT,
    INDEX idx_order_id (order_id),
    INDEX idx_status (payment_status),
    INDEX idx_transaction_id (transaction_id)
);

-- Shopping cart table
CREATE TABLE shopping_cart (
    cart_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_product (user_id, product_id),
    INDEX idx_user_id (user_id)
);

-- Product reviews table
CREATE TABLE product_reviews (
    review_id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    is_verified_purchase BOOLEAN DEFAULT FALSE,
    helpful_count INT DEFAULT 0,
    is_approved BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_product_review (user_id, product_id),
    INDEX idx_product_rating (product_id, rating),
    INDEX idx_user_id (user_id)
);

-- Wishlists table
CREATE TABLE wishlists (
    wishlist_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_product_wishlist (user_id, product_id),
    INDEX idx_user_id (user_id)
);

-- Coupons table
CREATE TABLE coupons (
    coupon_id INT PRIMARY KEY AUTO_INCREMENT,
    coupon_code VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    discount_type ENUM('percentage', 'fixed') NOT NULL,
    discount_value DECIMAL(10,2) NOT NULL,
    minimum_order_amount DECIMAL(10,2) DEFAULT 0.00,
    maximum_discount_amount DECIMAL(10,2),
    usage_limit INT DEFAULT 1,
    used_count INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    valid_from DATE NOT NULL,
    valid_until DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_coupon_code (coupon_code),
    INDEX idx_validity (valid_from, valid_until),
    INDEX idx_active (is_active)
);

-- Audit log table for tracking changes
CREATE TABLE audit_log (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    table_name VARCHAR(50) NOT NULL,
    record_id INT NOT NULL,
    action ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    old_values JSON,
    new_values JSON,
    user_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_table_record (table_name, record_id),
    INDEX idx_user_action (user_id, action),
    INDEX idx_created_at (created_at)
);

-- Stock movements table
CREATE TABLE stock_movements (
    movement_id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    movement_type ENUM('in', 'out', 'adjustment') NOT NULL,
    quantity INT NOT NULL,
    reason VARCHAR(100),
    reference_id INT,
    reference_type ENUM('order', 'purchase', 'adjustment', 'return'),
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE RESTRICT,
    FOREIGN KEY (created_by) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_product_movement (product_id, movement_type),
    INDEX idx_created_at (created_at)
);

-- ============================
-- STORED PROCEDURES
-- ============================

DELIMITER //

-- Procedure to add product to cart
CREATE PROCEDURE AddToCart(
    IN p_user_id INT,
    IN p_product_id INT,
    IN p_quantity INT
)
BEGIN
    DECLARE v_existing_quantity INT DEFAULT 0;
    DECLARE v_stock_quantity INT DEFAULT 0;
    
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Check stock availability
    SELECT quantity_in_stock INTO v_stock_quantity 
    FROM inventory 
    WHERE product_id = p_product_id;
    
    IF v_stock_quantity < p_quantity THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient stock available';
    END IF;
    
    -- Check if item already exists in cart
    SELECT quantity INTO v_existing_quantity
    FROM shopping_cart 
    WHERE user_id = p_user_id AND product_id = p_product_id;
    
    IF v_existing_quantity > 0 THEN
        -- Update existing cart item
        UPDATE shopping_cart 
        SET quantity = v_existing_quantity + p_quantity,
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = p_user_id AND product_id = p_product_id;
    ELSE
        -- Insert new cart item
        INSERT INTO shopping_cart (user_id, product_id, quantity)
        VALUES (p_user_id, p_product_id, p_quantity);
    END IF;
    
    COMMIT;
END //

-- Procedure to process order
CREATE PROCEDURE ProcessOrder(
    IN p_user_id INT,
    IN p_shipping_address TEXT,
    IN p_billing_address TEXT,
    IN p_coupon_code VARCHAR(50),
    OUT p_order_id INT,
    OUT p_order_number VARCHAR(20)
)
BEGIN
    DECLARE v_total_amount DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_tax_amount DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_shipping_amount DECIMAL(10,2) DEFAULT 50.00;
    DECLARE v_discount_amount DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_final_amount DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_order_number VARCHAR(20);
    
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Generate order number
    SET v_order_number = CONCAT('ORD', LPAD(FLOOR(RAND() * 999999), 6, '0'));
    
    -- Calculate total from cart
    SELECT SUM(sc.quantity * p.price) INTO v_total_amount
    FROM shopping_cart sc
    JOIN products p ON sc.product_id = p.product_id
    WHERE sc.user_id = p_user_id;
    
    IF v_total_amount IS NULL OR v_total_amount = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cart is empty';
    END IF;
    
    -- Calculate tax (9% GST)
    SET v_tax_amount = v_total_amount * 0.09;
    
    -- Apply coupon if provided
    IF p_coupon_code IS NOT NULL THEN
        CALL ApplyCoupon(p_coupon_code, v_total_amount, v_discount_amount);
    END IF;
    
    -- Calculate final amount
    SET v_final_amount = v_total_amount + v_tax_amount + v_shipping_amount - v_discount_amount;
    
    -- Create order
    INSERT INTO orders (
        user_id, order_number, total_amount, tax_amount, 
        shipping_amount, discount_amount, final_amount,
        coupon_code, shipping_address, billing_address
    ) VALUES (
        p_user_id, v_order_number, v_total_amount, v_tax_amount,
        v_shipping_amount, v_discount_amount, v_final_amount,
        p_coupon_code, p_shipping_address, p_billing_address
    );
    
    SET p_order_id = LAST_INSERT_ID();
    SET p_order_number = v_order_number;
    
    -- Move cart items to order items and update inventory
    INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price)
    SELECT p_order_id, sc.product_id, sc.quantity, p.price, (sc.quantity * p.price)
    FROM shopping_cart sc
    JOIN products p ON sc.product_id = p.product_id
    WHERE sc.user_id = p_user_id;
    
    -- Update inventory
    UPDATE inventory i
    JOIN shopping_cart sc ON i.product_id = sc.product_id
    SET i.quantity_in_stock = i.quantity_in_stock - sc.quantity,
        i.last_sold = CURDATE(),
        i.total_sold = i.total_sold + sc.quantity
    WHERE sc.user_id = p_user_id;
    
    -- Record stock movements
    INSERT INTO stock_movements (product_id, movement_type, quantity, reason, reference_id, reference_type, created_by)
    SELECT sc.product_id, 'out', sc.quantity, 'Order sale', p_order_id, 'order', p_user_id
    FROM shopping_cart sc
    WHERE sc.user_id = p_user_id;
    
    -- Clear cart
    DELETE FROM shopping_cart WHERE user_id = p_user_id;
    
    COMMIT;
END //

-- Procedure to apply coupon
CREATE PROCEDURE ApplyCoupon(
    IN p_coupon_code VARCHAR(50),
    IN p_order_amount DECIMAL(10,2),
    OUT p_discount_amount DECIMAL(10,2)
)
BEGIN
    DECLARE v_discount_type ENUM('percentage', 'fixed');
    DECLARE v_discount_value DECIMAL(10,2);
    DECLARE v_minimum_order_amount DECIMAL(10,2);
    DECLARE v_maximum_discount_amount DECIMAL(10,2);
    DECLARE v_usage_limit INT;
    DECLARE v_used_count INT;
    
    SET p_discount_amount = 0.00;
    
    SELECT discount_type, discount_value, minimum_order_amount, 
           maximum_discount_amount, usage_limit, used_count
    INTO v_discount_type, v_discount_value, v_minimum_order_amount,
         v_maximum_discount_amount, v_usage_limit, v_used_count
    FROM coupons
    WHERE coupon_code = p_coupon_code
      AND is_active = TRUE
      AND CURDATE() BETWEEN valid_from AND valid_until;
    
    IF v_discount_type IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid or expired coupon';
    END IF;
    
    IF p_order_amount < v_minimum_order_amount THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Order amount does not meet minimum requirement';
    END IF;
    
    IF v_used_count >= v_usage_limit THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Coupon usage limit exceeded';
    END IF;
    
    IF v_discount_type = 'percentage' THEN
        SET p_discount_amount = p_order_amount * (v_discount_value / 100);
        IF v_maximum_discount_amount IS NOT NULL AND p_discount_amount > v_maximum_discount_amount THEN
            SET p_discount_amount = v_maximum_discount_amount;
        END IF;
    ELSE
        SET p_discount_amount = v_discount_value;
    END IF;
    
    -- Update coupon usage
    UPDATE coupons 
    SET used_count = used_count + 1 
    WHERE coupon_code = p_coupon_code;
END //

-- Procedure to get low stock products
CREATE PROCEDURE GetLowStockProducts()
BEGIN
    SELECT 
        p.product_id,
        p.product_name,
        p.sku,
        i.quantity_in_stock,
        i.reorder_point,
        i.minimum_stock_level,
        c.category_name,
        s.supplier_name
    FROM products p
    JOIN inventory i ON p.product_id = i.product_id
    JOIN categories c ON p.category_id = c.category_id
    JOIN suppliers s ON p.supplier_id = s.supplier_id
    WHERE i.quantity_in_stock <= i.reorder_point
      AND p.is_active = TRUE
    ORDER BY (i.quantity_in_stock / NULLIF(i.reorder_point, 0)) ASC;
END //

-- Procedure for product search with filters
CREATE PROCEDURE SearchProducts(
    IN p_search_term VARCHAR(200),
    IN p_category_id INT,
    IN p_min_price DECIMAL(10,2),
    IN p_max_price DECIMAL(10,2),
    IN p_sort_by VARCHAR(20),
    IN p_sort_order VARCHAR(4),
    IN p_limit INT,
    IN p_offset INT
)
BEGIN
    SET @sql = 'SELECT p.*, c.category_name, s.supplier_name, i.quantity_in_stock,
                COALESCE(AVG(pr.rating), 0) as avg_rating,
                COUNT(pr.review_id) as review_count
                FROM products p
                JOIN categories c ON p.category_id = c.category_id
                JOIN suppliers s ON p.supplier_id = s.supplier_id
                LEFT JOIN inventory i ON p.product_id = i.product_id
                LEFT JOIN product_reviews pr ON p.product_id = pr.product_id AND pr.is_approved = TRUE
                WHERE p.is_active = TRUE';
    
    IF p_search_term IS NOT NULL AND p_search_term != '' THEN
        SET @sql = CONCAT(@sql, ' AND (MATCH(p.product_name, p.description) AGAINST(? IN NATURAL LANGUAGE MODE) OR p.product_name LIKE ? OR p.sku LIKE ?)');
    END IF;
    
    IF p_category_id IS NOT NULL THEN
        SET @sql = CONCAT(@sql, ' AND p.category_id = ', p_category_id);
    END IF;
    
    IF p_min_price IS NOT NULL THEN
        SET @sql = CONCAT(@sql, ' AND p.price >= ', p_min_price);
    END IF;
    
    IF p_max_price IS NOT NULL THEN
        SET @sql = CONCAT(@sql, ' AND p.price <= ', p_max_price);
    END IF;
    
    SET @sql = CONCAT(@sql, ' GROUP BY p.product_id');
    
    IF p_sort_by IS NOT NULL THEN
        SET @sql = CONCAT(@sql, ' ORDER BY ');
        CASE p_sort_by
            WHEN 'price' THEN SET @sql = CONCAT(@sql, 'p.price');
            WHEN 'rating' THEN SET @sql = CONCAT(@sql, 'avg_rating');
            WHEN 'name' THEN SET @sql = CONCAT(@sql, 'p.product_name');
            WHEN 'created' THEN SET @sql = CONCAT(@sql, 'p.created_at');
            WHEN 'created_at' THEN SET @sql = CONCAT(@sql, 'p.created_at');
            ELSE SET @sql = CONCAT(@sql, 'p.product_name');
        END CASE;
        
        IF p_sort_order = 'DESC' THEN
            SET @sql = CONCAT(@sql, ' DESC');
        ELSE
            SET @sql = CONCAT(@sql, ' ASC');
        END IF;
    END IF;
    
    IF p_limit IS NOT NULL THEN
        SET @sql = CONCAT(@sql, ' LIMIT ', p_limit);
        IF p_offset IS NOT NULL THEN
            SET @sql = CONCAT(@sql, ' OFFSET ', p_offset);
        END IF;
    END IF;
    
    PREPARE stmt FROM @sql;
    
    IF p_search_term IS NOT NULL AND p_search_term != '' THEN
        SET @search_param = p_search_term;
        SET @like_param = CONCAT('%', p_search_term, '%');
        EXECUTE stmt USING @search_param, @like_param, @like_param;
    ELSE
        EXECUTE stmt;
    END IF;
    
    DEALLOCATE PREPARE stmt;
END //

DELIMITER ;

-- ============================
-- FUNCTIONS
-- ============================

DELIMITER //

-- Function to calculate distance between two points (for delivery)
CREATE FUNCTION CalculateDistance(
    lat1 DOUBLE, lng1 DOUBLE,
    lat2 DOUBLE, lng2 DOUBLE
) RETURNS DOUBLE
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE distance DOUBLE;
    SET distance = (
        6371 * ACOS(
            COS(RADIANS(lat1)) * COS(RADIANS(lat2)) * 
            COS(RADIANS(lng2) - RADIANS(lng1)) + 
            SIN(RADIANS(lat1)) * SIN(RADIANS(lat2))
        )
    );
    RETURN distance;
END //

-- Function to get product average rating
CREATE FUNCTION GetProductRating(p_product_id INT) 
RETURNS DECIMAL(3,2)
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE avg_rating DECIMAL(3,2) DEFAULT 0.00;
    
    SELECT COALESCE(AVG(rating), 0.00) INTO avg_rating
    FROM product_reviews 
    WHERE product_id = p_product_id AND is_approved = TRUE;
    
    RETURN avg_rating;
END //

-- Function to check stock availability
CREATE FUNCTION CheckStockAvailability(p_product_id INT, p_quantity INT)
RETURNS BOOLEAN
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE stock_quantity INT DEFAULT 0;
    
    SELECT quantity_in_stock INTO stock_quantity
    FROM inventory
    WHERE product_id = p_product_id;
    
    RETURN stock_quantity >= p_quantity;
END //

DELIMITER ;

-- ============================
-- TRIGGERS
-- ============================

DELIMITER //

-- Trigger to update product rating when review is added/updated
CREATE TRIGGER tr_update_product_rating_after_review
AFTER INSERT ON product_reviews
FOR EACH ROW
BEGIN
    UPDATE products 
    SET updated_at = CURRENT_TIMESTAMP
    WHERE product_id = NEW.product_id;
END //

-- Trigger to log audit trail for important table changes
CREATE TRIGGER tr_audit_products_insert
AFTER INSERT ON products
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (table_name, record_id, action, new_values)
    VALUES ('products', NEW.product_id, 'INSERT', JSON_OBJECT(
        'product_name', NEW.product_name,
        'price', NEW.price,
        'category_id', NEW.category_id,
        'supplier_id', NEW.supplier_id,
        'is_active', NEW.is_active
    ));
END //

CREATE TRIGGER tr_audit_products_update
AFTER UPDATE ON products
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (table_name, record_id, action, old_values, new_values)
    VALUES ('products', NEW.product_id, 'UPDATE', 
        JSON_OBJECT(
            'product_name', OLD.product_name,
            'price', OLD.price,
            'category_id', OLD.category_id,
            'supplier_id', OLD.supplier_id,
            'is_active', OLD.is_active
        ),
        JSON_OBJECT(
            'product_name', NEW.product_name,
            'price', NEW.price,
            'category_id', NEW.category_id,
            'supplier_id', NEW.supplier_id,
            'is_active', NEW.is_active
        )
    );
END //

-- Trigger to prevent negative inventory
CREATE TRIGGER tr_check_inventory_update
BEFORE UPDATE ON inventory
FOR EACH ROW
BEGIN
    IF NEW.quantity_in_stock < 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Inventory cannot be negative';
    END IF;
END //

-- Trigger to update order total when order items change
CREATE TRIGGER tr_update_order_total_after_item_insert
AFTER INSERT ON order_items
FOR EACH ROW
BEGIN
    UPDATE orders 
    SET total_amount = (
        SELECT SUM(total_price) 
        FROM order_items 
        WHERE order_id = NEW.order_id
    ),
    updated_at = CURRENT_TIMESTAMP
    WHERE order_id = NEW.order_id;
END //

-- Trigger to send low stock alerts
CREATE TRIGGER tr_low_stock_alert
AFTER UPDATE ON inventory
FOR EACH ROW
BEGIN
    IF NEW.quantity_in_stock <= NEW.reorder_point AND OLD.quantity_in_stock > OLD.reorder_point THEN
        INSERT INTO audit_log (table_name, record_id, action, new_values)
        VALUES ('inventory', NEW.inventory_id, 'LOW_STOCK_ALERT', JSON_OBJECT(
            'product_id', NEW.product_id,
            'current_stock', NEW.quantity_in_stock,
            'reorder_point', NEW.reorder_point,
            'message', 'Stock level has fallen below reorder point'
        ));
    END IF;
END //

DELIMITER ;

-- ============================
-- EVENTS (Automated Tasks)
-- ============================

DELIMITER //

-- Event to clean up old cart items (30 days)
CREATE EVENT IF NOT EXISTS evt_cleanup_old_cart_items
ON SCHEDULE EVERY 1 DAY
STARTS CURRENT_TIMESTAMP
DO
BEGIN
    DELETE FROM shopping_cart 
    WHERE created_at < DATE_SUB(NOW(), INTERVAL 30 DAY);
END //

-- Event to update product popularity based on sales
CREATE EVENT IF NOT EXISTS evt_update_product_popularity
ON SCHEDULE EVERY 1 WEEK
STARTS CURRENT_TIMESTAMP
DO
BEGIN
    UPDATE products p
    SET tags = JSON_SET(
        COALESCE(tags, JSON_OBJECT()),
        '$.popularity_score',
        (
            SELECT COALESCE(SUM(oi.quantity), 0)
            FROM order_items oi
            JOIN orders o ON oi.order_id = o.order_id
            WHERE oi.product_id = p.product_id
              AND o.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        )
    );
END //

DELIMITER ;

-- ============================
-- VIEWS FOR EASY QUERYING
-- ============================

-- View for product details with all related information
CREATE VIEW vw_product_details AS
SELECT 
    p.*,
    c.category_name,
    s.supplier_name,
    s.contact_person as supplier_contact,
    i.quantity_in_stock,
    i.reorder_point,
    i.location,
    GetProductRating(p.product_id) as avg_rating,
    (SELECT COUNT(*) FROM product_reviews WHERE product_id = p.product_id AND is_approved = TRUE) as review_count,
    (p.price - (p.price * p.discount_percentage / 100)) as discounted_price
FROM products p
JOIN categories c ON p.category_id = c.category_id
JOIN suppliers s ON p.supplier_id = s.supplier_id
LEFT JOIN inventory i ON p.product_id = i.product_id;

-- View for order summary
CREATE VIEW vw_order_summary AS
SELECT 
    o.*,
    u.first_name,
    u.last_name,
    u.email,
    u.phone,
    COUNT(oi.order_item_id) as item_count,
    p.payment_status,
    p.payment_method
FROM orders o
JOIN users u ON o.user_id = u.user_id
LEFT JOIN order_items oi ON o.order_id = oi.order_id
LEFT JOIN payments p ON o.order_id = p.order_id
GROUP BY o.order_id;

-- View for inventory status
CREATE VIEW vw_inventory_status AS
SELECT 
    p.product_id,
    p.product_name,
    p.sku,
    c.category_name,
    i.quantity_in_stock,
    i.reorder_point,
    i.minimum_stock_level,
    i.maximum_stock_level,
    CASE 
        WHEN i.quantity_in_stock = 0 THEN 'Out of Stock'
        WHEN i.quantity_in_stock <= i.reorder_point THEN 'Low Stock'
        WHEN i.quantity_in_stock >= i.maximum_stock_level THEN 'Overstock'
        ELSE 'Normal'
    END as stock_status,
    i.last_restocked,
    i.last_sold
FROM products p
JOIN inventory i ON p.product_id = i.product_id
JOIN categories c ON p.category_id = c.category_id
WHERE p.is_active = TRUE;

-- Create indexes for better performance
CREATE INDEX idx_orders_user_status ON orders(user_id, order_status);
CREATE INDEX idx_order_items_order_product ON order_items(order_id, product_id);
CREATE INDEX idx_reviews_product_approved ON product_reviews(product_id, is_approved);
CREATE INDEX idx_inventory_stock_status ON inventory(quantity_in_stock, reorder_point);
CREATE INDEX idx_products_category_active ON products(category_id, is_active);
CREATE INDEX idx_audit_log_timestamp ON audit_log(created_at);

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE ON cash_carry_mart.* TO 'app_user'@'%';
GRANT EXECUTE ON cash_carry_mart.* TO 'app_user'@'%';