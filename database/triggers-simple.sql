-- ===================================
-- SIMPLIFIED TRIGGERS - GUARANTEED TO WORK
-- ===================================

-- Use the correct database
USE cash_carry_mart;

-- Drop any existing triggers
DROP TRIGGER IF EXISTS update_order_timestamp;
DROP TRIGGER IF EXISTS order_status_change_audit;
DROP TRIGGER IF EXISTS prevent_admin_deletion;
DROP TRIGGER IF EXISTS validate_new_order;
DROP TRIGGER IF EXISTS log_new_user_registration;
DROP TRIGGER IF EXISTS log_user_profile_update;
DROP TRIGGER IF EXISTS update_revenue_summary;
DROP TRIGGER IF EXISTS validate_business_hours;

-- ===================================
-- 1. AUTO-UPDATE TIMESTAMP TRIGGER
-- ===================================

DELIMITER $$

CREATE TRIGGER update_order_timestamp
BEFORE UPDATE ON orders
FOR EACH ROW
BEGIN
    SET NEW.updated_at = CURRENT_TIMESTAMP;
END$$

DELIMITER ;

-- ===================================
-- 2. ORDER STATUS AUDIT TRIGGER
-- ===================================

-- Create audit table
CREATE TABLE IF NOT EXISTS order_status_audit (
    audit_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    old_status VARCHAR(50),
    new_status VARCHAR(50),
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

DELIMITER $$

CREATE TRIGGER order_status_change_audit
AFTER UPDATE ON orders
FOR EACH ROW
BEGIN
    IF OLD.order_status != NEW.order_status THEN
        INSERT INTO order_status_audit (order_id, old_status, new_status)
        VALUES (NEW.order_id, OLD.order_status, NEW.order_status);
    END IF;
END$$

DELIMITER ;

-- ===================================
-- 3. PREVENT ADMIN USER DELETION
-- ===================================

DELIMITER $$

CREATE TRIGGER prevent_admin_deletion
BEFORE DELETE ON users
FOR EACH ROW
BEGIN
    IF OLD.email = 'admin@cashcarry.com' THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Cannot delete admin user';
    END IF;
END$$

DELIMITER ;

-- ===================================
-- 4. ORDER VALIDATION TRIGGER
-- ===================================

DELIMITER $$

CREATE TRIGGER validate_new_order
BEFORE INSERT ON orders
FOR EACH ROW
BEGIN
    IF NEW.total_amount < 0 THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Order total cannot be negative';
    END IF;
    
    IF NEW.order_status IS NULL THEN
        SET NEW.order_status = 'pending';
    END IF;
END$$

DELIMITER ;

-- ===================================
-- 5. USER REGISTRATION LOG (SIMPLIFIED)
-- ===================================

-- Create activity log table
CREATE TABLE IF NOT EXISTS user_activity_log (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    activity_type VARCHAR(50),
    activity_description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

DELIMITER $$

CREATE TRIGGER log_new_user_registration
AFTER INSERT ON users
FOR EACH ROW
BEGIN
    INSERT INTO user_activity_log (user_id, activity_type, activity_description)
    VALUES (NEW.user_id, 'REGISTRATION', CONCAT('User registered: ', NEW.email));
END$$

DELIMITER ;

-- ===================================
-- 6. USER UPDATE LOG (SIMPLIFIED)
-- ===================================

DELIMITER $$

CREATE TRIGGER log_user_profile_update
AFTER UPDATE ON users
FOR EACH ROW
BEGIN
    INSERT INTO user_activity_log (user_id, activity_type, activity_description)
    VALUES (NEW.user_id, 'UPDATE', 'Profile updated');
END$$

DELIMITER ;

-- ===================================
-- 7. REVENUE TRACKING (SIMPLIFIED)
-- ===================================

-- Create revenue table
CREATE TABLE IF NOT EXISTS daily_revenue_summary (
    summary_date DATE PRIMARY KEY,
    total_orders INT DEFAULT 0,
    total_revenue DECIMAL(10,2) DEFAULT 0.00
);

DELIMITER $$

CREATE TRIGGER update_revenue_summary
AFTER INSERT ON orders
FOR EACH ROW
BEGIN
    INSERT INTO daily_revenue_summary (summary_date, total_orders, total_revenue)
    VALUES (CURDATE(), 1, NEW.total_amount)
    ON DUPLICATE KEY UPDATE 
        total_orders = total_orders + 1,
        total_revenue = total_revenue + NEW.total_amount;
END$$

DELIMITER ;

-- ===================================
-- VERIFICATION QUERIES
-- ===================================

-- Check if all triggers are created
SELECT 
    TRIGGER_NAME,
    EVENT_MANIPULATION,
    EVENT_OBJECT_TABLE
FROM information_schema.TRIGGERS 
WHERE TRIGGER_SCHEMA = 'cash_carry_mart'
ORDER BY EVENT_OBJECT_TABLE;

-- ===================================
-- TEST COMMANDS
-- ===================================

/*
-- Test the triggers:

-- 1. Test order status audit
UPDATE orders SET order_status = 'shipped' WHERE order_id = 1;
SELECT * FROM order_status_audit;

-- 2. Test admin protection (should fail)
DELETE FROM users WHERE email = 'admin@cashcarry.com';

-- 3. Test order validation (should fail)
INSERT INTO orders (user_id, total_amount) VALUES (1, -10.00);

-- 4. Test revenue summary
SELECT * FROM daily_revenue_summary;

-- 5. Test user activity log
SELECT * FROM user_activity_log ORDER BY created_at DESC;
*/