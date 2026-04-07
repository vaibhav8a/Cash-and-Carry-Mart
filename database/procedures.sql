-- ===================================
-- STORED PROCEDURES FOR CASH & CARRY MART
-- ===================================

USE cash_carry_mart;

-- ===================================
-- 1. GET USER ORDER HISTORY PROCEDURE
-- ===================================

DELIMITER $$

CREATE PROCEDURE GetUserOrderHistory(
    IN p_user_id INT,
    IN p_limit INT DEFAULT 10
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    SELECT 
        o.order_id,
        o.total_amount,
        o.order_status,
        o.shipping_address,
        o.payment_method,
        o.created_at,
        CONCAT(u.first_name, ' ', u.last_name) as customer_name
    FROM orders o
    JOIN users u ON o.user_id = u.user_id
    WHERE o.user_id = p_user_id
    ORDER BY o.created_at DESC
    LIMIT p_limit;
END$$

DELIMITER ;

-- ===================================
-- 2. CREATE ORDER PROCEDURE
-- ===================================

DELIMITER $$

CREATE PROCEDURE CreateOrder(
    IN p_user_id INT,
    IN p_total_amount DECIMAL(10,2),
    IN p_shipping_address TEXT,
    IN p_payment_method VARCHAR(50),
    IN p_phone VARCHAR(20),
    IN p_notes TEXT,
    OUT p_order_id INT,
    OUT p_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_status = 'ERROR';
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
    
    -- Validate user exists
    IF NOT EXISTS (SELECT 1 FROM users WHERE user_id = p_user_id AND is_active = 1) THEN
        SET p_status = 'USER_NOT_FOUND';
        ROLLBACK;
    ELSE
        -- Insert order
        INSERT INTO orders (user_id, total_amount, shipping_address, payment_method, phone, notes)
        VALUES (p_user_id, p_total_amount, p_shipping_address, p_payment_method, p_phone, p_notes);
        
        SET p_order_id = LAST_INSERT_ID();
        SET p_status = 'SUCCESS';
        
        COMMIT;
    END IF;
END$$

DELIMITER ;

-- ===================================
-- 3. UPDATE ORDER STATUS PROCEDURE
-- ===================================

DELIMITER $$

CREATE PROCEDURE UpdateOrderStatus(
    IN p_order_id INT,
    IN p_new_status VARCHAR(50),
    IN p_admin_user_id INT,
    OUT p_result VARCHAR(100)
)
BEGIN
    DECLARE v_old_status VARCHAR(50);
    DECLARE v_user_type VARCHAR(20);
    
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result = 'ERROR: Database error occurred';
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
    
    -- Check if admin user exists and is admin
    SELECT user_type INTO v_user_type 
    FROM users 
    WHERE user_id = p_admin_user_id;
    
    IF v_user_type != 'admin' THEN
        SET p_result = 'ERROR: Only admin users can update order status';
        ROLLBACK;
    ELSE
        -- Get current status
        SELECT order_status INTO v_old_status 
        FROM orders 
        WHERE order_id = p_order_id;
        
        IF v_old_status IS NULL THEN
            SET p_result = 'ERROR: Order not found';
            ROLLBACK;
        ELSE
            -- Update order status
            UPDATE orders 
            SET order_status = p_new_status 
            WHERE order_id = p_order_id;
            
            SET p_result = CONCAT('SUCCESS: Order ', p_order_id, ' status changed from ', v_old_status, ' to ', p_new_status);
            COMMIT;
        END IF;
    END IF;
END$$

DELIMITER ;

-- ===================================
-- 4. GET DAILY SALES REPORT PROCEDURE
-- ===================================

DELIMITER $$

CREATE PROCEDURE GetDailySalesReport(
    IN p_report_date DATE
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    SELECT 
        COUNT(*) as total_orders,
        SUM(total_amount) as total_revenue,
        AVG(total_amount) as average_order_value,
        COUNT(CASE WHEN order_status = 'pending' THEN 1 END) as pending_orders,
        COUNT(CASE WHEN order_status = 'confirmed' THEN 1 END) as confirmed_orders,
        COUNT(CASE WHEN order_status = 'shipped' THEN 1 END) as shipped_orders,
        COUNT(CASE WHEN order_status = 'delivered' THEN 1 END) as delivered_orders,
        COUNT(CASE WHEN order_status = 'cancelled' THEN 1 END) as cancelled_orders
    FROM orders 
    WHERE DATE(created_at) = p_report_date;
    
    -- Also return top customers for the day
    SELECT 
        u.user_id,
        CONCAT(u.first_name, ' ', u.last_name) as customer_name,
        u.email,
        COUNT(o.order_id) as orders_count,
        SUM(o.total_amount) as total_spent
    FROM orders o
    JOIN users u ON o.user_id = u.user_id
    WHERE DATE(o.created_at) = p_report_date
    GROUP BY u.user_id, u.first_name, u.last_name, u.email
    ORDER BY total_spent DESC
    LIMIT 5;
END$$

DELIMITER ;

-- ===================================
-- 5. USER REGISTRATION PROCEDURE
-- ===================================

DELIMITER $$

CREATE PROCEDURE RegisterUser(
    IN p_username VARCHAR(50),
    IN p_email VARCHAR(100),
    IN p_password_hash VARCHAR(255),
    IN p_first_name VARCHAR(50),
    IN p_last_name VARCHAR(50),
    IN p_phone VARCHAR(20),
    OUT p_user_id INT,
    OUT p_result VARCHAR(100)
)
BEGIN
    DECLARE v_email_count INT DEFAULT 0;
    DECLARE v_username_count INT DEFAULT 0;
    
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result = 'ERROR: Registration failed';
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
    
    -- Check if email already exists
    SELECT COUNT(*) INTO v_email_count 
    FROM users 
    WHERE email = p_email;
    
    -- Check if username already exists
    SELECT COUNT(*) INTO v_username_count 
    FROM users 
    WHERE username = p_username;
    
    IF v_email_count > 0 THEN
        SET p_result = 'ERROR: Email already exists';
        SET p_user_id = NULL;
        ROLLBACK;
    ELSEIF v_username_count > 0 THEN
        SET p_result = 'ERROR: Username already exists';
        SET p_user_id = NULL;
        ROLLBACK;
    ELSE
        -- Insert new user
        INSERT INTO users (username, email, password_hash, first_name, last_name, phone, user_type)
        VALUES (p_username, p_email, p_password_hash, p_first_name, p_last_name, p_phone, 'customer');
        
        SET p_user_id = LAST_INSERT_ID();
        SET p_result = 'SUCCESS: User registered successfully';
        COMMIT;
    END IF;
END$$

DELIMITER ;

-- ===================================
-- PROCEDURE USAGE EXAMPLES
-- ===================================

/*
-- 1. Get user order history
CALL GetUserOrderHistory(2, 5);

-- 2. Create new order
CALL CreateOrder(2, 49.99, '123 Main St', 'card', '555-0123', 'Please ring doorbell', @order_id, @status);
SELECT @order_id, @status;

-- 3. Update order status (admin only)
CALL UpdateOrderStatus(1, 'shipped', 1, @result);
SELECT @result;

-- 4. Get daily sales report
CALL GetDailySalesReport('2024-01-01');

-- 5. Register new user
CALL RegisterUser('johndoe', 'john@example.com', 'hashedpassword', 'John', 'Doe', '555-1234', @new_user_id, @reg_result);
SELECT @new_user_id, @reg_result;
*/

-- ===================================
-- VIEW ALL PROCEDURES
-- ===================================

SELECT 
    ROUTINE_NAME as procedure_name,
    ROUTINE_TYPE,
    CREATED,
    LAST_ALTERED
FROM information_schema.ROUTINES 
WHERE ROUTINE_SCHEMA = 'cash_carry_mart' 
AND ROUTINE_TYPE = 'PROCEDURE'
ORDER BY ROUTINE_NAME;