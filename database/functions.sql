-- ===================================
-- STORED FUNCTIONS FOR CASH & CARRY MART
-- ===================================

USE cash_carry_mart;

-- ===================================
-- 1. CALCULATE ORDER TOTAL FUNCTION
-- ===================================

DELIMITER $$

CREATE FUNCTION CalculateOrderTotal(
    p_order_id INT
) RETURNS DECIMAL(10,2)
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE v_total DECIMAL(10,2) DEFAULT 0.00;
    
    SELECT IFNULL(total_amount, 0.00) 
    INTO v_total
    FROM orders 
    WHERE order_id = p_order_id;
    
    RETURN v_total;
END$$

DELIMITER ;

-- ===================================
-- 2. GET USER FULL NAME FUNCTION
-- ===================================

DELIMITER $$

CREATE FUNCTION GetUserFullName(
    p_user_id INT
) RETURNS VARCHAR(101)
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE v_full_name VARCHAR(101) DEFAULT 'Unknown User';
    
    SELECT CONCAT(IFNULL(first_name, ''), ' ', IFNULL(last_name, '')) 
    INTO v_full_name
    FROM users 
    WHERE user_id = p_user_id;
    
    RETURN TRIM(v_full_name);
END$$

DELIMITER ;

-- ===================================
-- 3. CALCULATE USER LIFETIME VALUE FUNCTION
-- ===================================

DELIMITER $$

CREATE FUNCTION GetUserLifetimeValue(
    p_user_id INT
) RETURNS DECIMAL(10,2)
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE v_lifetime_value DECIMAL(10,2) DEFAULT 0.00;
    
    SELECT IFNULL(SUM(total_amount), 0.00) 
    INTO v_lifetime_value
    FROM orders 
    WHERE user_id = p_user_id 
    AND order_status NOT IN ('cancelled');
    
    RETURN v_lifetime_value;
END$$

DELIMITER ;

-- ===================================
-- 4. COUNT USER ORDERS FUNCTION
-- ===================================

DELIMITER $$

CREATE FUNCTION CountUserOrders(
    p_user_id INT,
    p_status VARCHAR(50)
) RETURNS INT
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE v_count INT DEFAULT 0;
    
    IF p_status IS NULL OR p_status = '' THEN
        SELECT COUNT(*) 
        INTO v_count
        FROM orders 
        WHERE user_id = p_user_id;
    ELSE
        SELECT COUNT(*) 
        INTO v_count
        FROM orders 
        WHERE user_id = p_user_id 
        AND order_status = p_status;
    END IF;
    
    RETURN v_count;
END$$

DELIMITER ;

-- ===================================
-- 5. CALCULATE DAYS SINCE LAST ORDER FUNCTION
-- ===================================

DELIMITER $$

CREATE FUNCTION DaysSinceLastOrder(
    p_user_id INT
) RETURNS INT
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE v_last_order_date DATE;
    DECLARE v_days_diff INT DEFAULT 0;
    
    SELECT MAX(DATE(created_at)) 
    INTO v_last_order_date
    FROM orders 
    WHERE user_id = p_user_id;
    
    IF v_last_order_date IS NOT NULL THEN
        SET v_days_diff = DATEDIFF(CURDATE(), v_last_order_date);
    ELSE
        SET v_days_diff = -1; -- Never placed an order
    END IF;
    
    RETURN v_days_diff;
END$$

DELIMITER ;

-- ===================================
-- 6. GET ORDER STATUS DISPLAY FUNCTION
-- ===================================

DELIMITER $$

CREATE FUNCTION GetOrderStatusDisplay(
    p_order_status VARCHAR(50)
) RETURNS VARCHAR(100)
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE v_display VARCHAR(100);
    
    CASE p_order_status
        WHEN 'pending' THEN SET v_display = '⏳ Pending';
        WHEN 'confirmed' THEN SET v_display = '✅ Confirmed';
        WHEN 'shipped' THEN SET v_display = '🚚 Shipped';
        WHEN 'delivered' THEN SET v_display = '📦 Delivered';
        WHEN 'cancelled' THEN SET v_display = '❌ Cancelled';
        ELSE SET v_display = '❓ Unknown';
    END CASE;
    
    RETURN v_display;
END$$

DELIMITER ;

-- ===================================
-- 7. CALCULATE BUSINESS DAYS FUNCTION
-- ===================================

DELIMITER $$

CREATE FUNCTION CalculateBusinessDays(
    p_start_date DATE,
    p_end_date DATE
) RETURNS INT
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE v_days INT DEFAULT 0;
    DECLARE v_current_date DATE;
    DECLARE v_day_of_week INT;
    
    SET v_current_date = p_start_date;
    
    WHILE v_current_date <= p_end_date DO
        SET v_day_of_week = DAYOFWEEK(v_current_date);
        -- Monday = 2, Tuesday = 3, ..., Saturday = 7, Sunday = 1
        IF v_day_of_week BETWEEN 2 AND 6 THEN
            SET v_days = v_days + 1;
        END IF;
        SET v_current_date = DATE_ADD(v_current_date, INTERVAL 1 DAY);
    END WHILE;
    
    RETURN v_days;
END$$

DELIMITER ;

-- ===================================
-- 8. VALIDATE EMAIL FORMAT FUNCTION
-- ===================================

DELIMITER $$

CREATE FUNCTION ValidateEmail(
    p_email VARCHAR(255)
) RETURNS BOOLEAN
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE v_is_valid BOOLEAN DEFAULT FALSE;
    
    -- Basic email validation using REGEXP
    IF p_email REGEXP '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
        SET v_is_valid = TRUE;
    END IF;
    
    RETURN v_is_valid;
END$$

DELIMITER ;

-- ===================================
-- FUNCTION USAGE EXAMPLES
-- ===================================

/*
-- 1. Calculate order total
SELECT CalculateOrderTotal(1) as order_total;

-- 2. Get user full name
SELECT GetUserFullName(2) as customer_name;

-- 3. Get user lifetime value
SELECT GetUserLifetimeValue(2) as lifetime_value;

-- 4. Count user orders
SELECT CountUserOrders(2, 'delivered') as delivered_orders;
SELECT CountUserOrders(2, NULL) as total_orders;

-- 5. Days since last order
SELECT DaysSinceLastOrder(2) as days_since_last_order;

-- 6. Get formatted order status
SELECT 
    order_id,
    GetOrderStatusDisplay(order_status) as status_display
FROM orders 
LIMIT 5;

-- 7. Calculate business days
SELECT CalculateBusinessDays('2024-01-01', '2024-01-15') as business_days;

-- 8. Validate email
SELECT ValidateEmail('user@example.com') as is_valid_email;
SELECT ValidateEmail('invalid-email') as is_invalid_email;

-- Complex query using multiple functions
SELECT 
    u.user_id,
    GetUserFullName(u.user_id) as full_name,
    u.email,
    ValidateEmail(u.email) as has_valid_email,
    CountUserOrders(u.user_id, NULL) as total_orders,
    GetUserLifetimeValue(u.user_id) as lifetime_value,
    DaysSinceLastOrder(u.user_id) as days_since_last_order
FROM users u
WHERE u.user_type = 'customer'
ORDER BY lifetime_value DESC
LIMIT 10;
*/

-- ===================================
-- VIEW ALL FUNCTIONS
-- ===================================

SELECT 
    ROUTINE_NAME as function_name,
    ROUTINE_TYPE,
    DATA_TYPE as return_type,
    CREATED,
    LAST_ALTERED
FROM information_schema.ROUTINES 
WHERE ROUTINE_SCHEMA = 'cash_carry_mart' 
AND ROUTINE_TYPE = 'FUNCTION'
ORDER BY ROUTINE_NAME;