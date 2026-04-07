-- ===================================
-- TRIGGERS FOR CASH & CARRY MART E-COMMERCE PROJECT
-- ===================================

-- Use the correct database
USE cash_carry_mart;

-- ===================================
-- 1. AUTO-UPDATE TIMESTAMP TRIGGER
-- ===================================

-- Trigger to automatically update the 'updated_at' field whenever an order is modified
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

-- First, create an audit table to track order status changes
CREATE TABLE IF NOT EXISTS order_status_audit (
    audit_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    old_status VARCHAR(50),
    new_status VARCHAR(50),
    changed_by VARCHAR(100) DEFAULT 'system',
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
);

-- Trigger to log order status changes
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

-- Trigger to prevent deletion of admin users
DELIMITER $$

CREATE TRIGGER prevent_admin_deletion
    BEFORE DELETE ON users
    FOR EACH ROW
BEGIN
    IF OLD.email = 'admin@cashcarry.com' OR OLD.user_type = 'admin' THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Cannot delete admin user. Admin users are protected.';
    END IF;
END$$

DELIMITER ;

-- ===================================
-- 4. ORDER VALIDATION TRIGGER
-- ===================================

-- Trigger to validate order data before insertion
DELIMITER $$

CREATE TRIGGER validate_new_order
    BEFORE INSERT ON orders
    FOR EACH ROW
BEGIN
    -- Validate total amount is positive
    IF NEW.total_amount < 0 THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Order total amount cannot be negative';
    END IF;
    
    -- Validate user exists
    IF NOT EXISTS (SELECT 1 FROM users WHERE user_id = NEW.user_id) THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Invalid user ID. User does not exist.';
    END IF;
    
    -- Set default order status if not provided
    IF NEW.order_status IS NULL OR NEW.order_status = '' THEN
        SET NEW.order_status = 'pending';
    END IF;
END$$

DELIMITER ;

-- ===================================
-- 5. USER ACTIVITY LOG TRIGGER
-- ===================================

-- Create user activity log table
CREATE TABLE IF NOT EXISTS user_activity_log (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    activity_type ENUM('CREATED', 'UPDATED', 'LOGIN_ATTEMPT') NOT NULL,
    activity_description TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_activity_type (activity_type)
);

-- Trigger to log new user registrations
DELIMITER $$

CREATE TRIGGER log_new_user_registration
    AFTER INSERT ON users
    FOR EACH ROW
BEGIN
    INSERT INTO user_activity_log (user_id, activity_type, activity_description)
    VALUES (NEW.user_id, 'CREATED', CONCAT('New user registered: ', NEW.email));
END$$

DELIMITER ;

-- Trigger to log user profile updates (FIXED)
DELIMITER $$

CREATE TRIGGER log_user_profile_update
    AFTER UPDATE ON users
    FOR EACH ROW
BEGIN
    DECLARE changes TEXT DEFAULT '';
    
    -- Check email change
    IF OLD.email != NEW.email THEN
        SET changes = CONCAT(changes, 'Email changed from ', OLD.email, ' to ', NEW.email, '; ');
    END IF;
    
    -- Check first name change (using actual column names)
    IF OLD.first_name != NEW.first_name THEN
        SET changes = CONCAT(changes, 'First name changed from ', OLD.first_name, ' to ', NEW.first_name, '; ');
    END IF;
    
    -- Check last name change
    IF OLD.last_name != NEW.last_name THEN
        SET changes = CONCAT(changes, 'Last name changed from ', OLD.last_name, ' to ', NEW.last_name, '; ');
    END IF;
    
    -- Only log if there were actual changes
    IF LENGTH(changes) > 0 THEN
        INSERT INTO user_activity_log (user_id, activity_type, activity_description)
        VALUES (NEW.user_id, 'UPDATED', changes);
    END IF;
END$$

DELIMITER ;

-- ===================================
-- 6. REVENUE CALCULATION TRIGGER
-- ===================================

-- Create revenue summary table
CREATE TABLE IF NOT EXISTS daily_revenue_summary (
    summary_date DATE PRIMARY KEY,
    total_orders INT DEFAULT 0,
    total_revenue DECIMAL(10,2) DEFAULT 0.00,
    average_order_value DECIMAL(10,2) DEFAULT 0.00,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Trigger to update revenue summary when order is placed
DELIMITER $$

CREATE TRIGGER update_revenue_summary
    AFTER INSERT ON orders
    FOR EACH ROW
BEGIN
    DECLARE order_date DATE;
    DECLARE existing_orders INT DEFAULT 0;
    DECLARE existing_revenue DECIMAL(10,2) DEFAULT 0.00;
    
    SET order_date = DATE(NEW.created_at);
    
    -- Check if record exists for today
    SELECT total_orders, total_revenue 
    INTO existing_orders, existing_revenue
    FROM daily_revenue_summary 
    WHERE summary_date = order_date;
    
    -- If record exists, update it
    IF existing_orders IS NOT NULL THEN
        UPDATE daily_revenue_summary 
        SET 
            total_orders = total_orders + 1,
            total_revenue = total_revenue + NEW.total_amount,
            average_order_value = (total_revenue + NEW.total_amount) / (total_orders + 1)
        WHERE summary_date = order_date;
    ELSE
        -- Create new record
        INSERT INTO daily_revenue_summary (summary_date, total_orders, total_revenue, average_order_value)
        VALUES (order_date, 1, NEW.total_amount, NEW.total_amount);
    END IF;
END$$

DELIMITER ;

-- ===================================
-- 7. BUSINESS HOURS VALIDATION TRIGGER
-- ===================================

-- Trigger to check if orders are placed during business hours
DELIMITER $$

CREATE TRIGGER validate_business_hours
    BEFORE INSERT ON orders
    FOR EACH ROW
BEGIN
    DECLARE current_hour INT;
    DECLARE current_day VARCHAR(10);
    
    SET current_hour = HOUR(NOW());
    SET current_day = DAYNAME(NOW());
    
    -- Business hours: Monday-Saturday 9 AM to 9 PM
    IF current_day = 'Sunday' OR current_hour < 9 OR current_hour >= 21 THEN
        -- Allow order but add note
        SET NEW.notes = CONCAT(
            IFNULL(NEW.notes, ''), 
            ' [Order placed outside business hours: ', 
            current_day, ' ', TIME(NOW()), ']'
        );
    END IF;
END$$

DELIMITER ;

-- ===================================
-- TRIGGER USAGE EXAMPLES & TEST DATA
-- ===================================

-- Test the triggers with sample operations:

-- 1. Test order status audit trigger
-- UPDATE orders SET order_status = 'confirmed' WHERE order_id = 1;

-- 2. Test revenue summary trigger (will auto-populate when you place orders)

-- 3. Test user deletion protection
-- DELETE FROM users WHERE email = 'admin@cashcarry.com'; -- This should fail

-- ===================================
-- VIEWS TO MONITOR TRIGGER ACTIVITIES
-- ===================================

-- View to see recent order status changes
CREATE VIEW recent_order_changes AS
SELECT 
    osa.audit_id,
    osa.order_id,
    osa.old_status,
    osa.new_status,
    osa.changed_at,
    u.email as customer_email
FROM order_status_audit osa
JOIN orders o ON osa.order_id = o.order_id
JOIN users u ON o.user_id = u.user_id
ORDER BY osa.changed_at DESC
LIMIT 50;

-- View to see user activity summary
CREATE VIEW user_activity_summary AS
SELECT 
    u.user_id,
    u.email,
    CONCAT(u.first_name, ' ', u.last_name) as full_name,
    COUNT(ual.log_id) as total_activities,
    MAX(ual.created_at) as last_activity
FROM users u
LEFT JOIN user_activity_log ual ON u.user_id = ual.user_id
GROUP BY u.user_id, u.email, u.first_name, u.last_name
ORDER BY last_activity DESC;

-- View to see daily revenue trends
CREATE VIEW revenue_trends AS
SELECT 
    summary_date,
    total_orders,
    total_revenue,
    average_order_value,
    LAG(total_revenue) OVER (ORDER BY summary_date) as prev_day_revenue,
    total_revenue - LAG(total_revenue) OVER (ORDER BY summary_date) as revenue_change
FROM daily_revenue_summary
ORDER BY summary_date DESC;

-- ===================================
-- VERIFICATION QUERIES
-- ===================================

-- Check all triggers are created
SELECT 
    TRIGGER_NAME,
    EVENT_MANIPULATION,
    EVENT_OBJECT_TABLE,
    ACTION_TIMING
FROM information_schema.TRIGGERS 
WHERE TRIGGER_SCHEMA = 'cash_carry_mart'
ORDER BY EVENT_OBJECT_TABLE, ACTION_TIMING;

-- Show trigger count by table
SELECT 
    EVENT_OBJECT_TABLE as table_name,
    COUNT(*) as trigger_count
FROM information_schema.TRIGGERS 
WHERE TRIGGER_SCHEMA = 'cash_carry_mart'
GROUP BY EVENT_OBJECT_TABLE;

-- ===================================
-- NOTES FOR VIVA DEMONSTRATION
-- ===================================

/*
TRIGGERS IMPLEMENTED:

1. UPDATE TIMESTAMP TRIGGER
   - Automatically updates 'updated_at' field when orders are modified
   - Ensures data consistency without manual intervention

2. ORDER STATUS AUDIT TRIGGER  
   - Tracks all order status changes for compliance and debugging
   - Creates audit trail for business analysis

3. ADMIN DELETION PROTECTION
   - Prevents accidental deletion of admin users
   - Ensures system security and access control

4. ORDER VALIDATION TRIGGER
   - Validates order data before insertion
   - Ensures data integrity and business rules compliance

5. USER ACTIVITY LOGGING
   - Logs user registrations and profile updates
   - Helps with user behavior analysis and security monitoring

6. REVENUE CALCULATION TRIGGER
   - Automatically maintains daily revenue summaries
   - Provides real-time business metrics

7. BUSINESS HOURS VALIDATION
   - Adds notes for orders placed outside business hours
   - Helps with order processing and delivery planning

BENEFITS:
- Automatic data maintenance
- Business rule enforcement
- Audit trail creation
- Real-time analytics
- Data integrity protection
- Security enhancement

DEMONSTRATION:
- Place orders and show audit logs
- Try to delete admin user (will fail)
- Update order status and see logs
- View revenue summaries
- Show user activity logs
*/