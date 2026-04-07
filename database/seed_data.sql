-- Sample Data for Cash & Carry Mart System
-- This file contains realistic sample data for testing and demonstration
-- Load this after 01_schema.sql

USE cash_carry_mart;

-- Insert sample categories
INSERT INTO categories (category_name, description, image_url) VALUES
('Fruits & Vegetables', 'Fresh fruits and vegetables', '/images/categories/fruits-vegetables.jpg'),
('Dairy & Eggs', 'Milk, cheese, yogurt and eggs', '/images/categories/dairy-eggs.jpg'),
('Meat & Seafood', 'Fresh meat and seafood products', '/images/categories/meat-seafood.jpg'),
('Bakery', 'Fresh bread, cakes and bakery items', '/images/categories/bakery.jpg'),
('Pantry Staples', 'Rice, dal, oil and cooking essentials', '/images/categories/pantry.jpg'),
('Snacks & Beverages', 'Chips, cookies, soft drinks', '/images/categories/snacks-beverages.jpg'),
('Personal Care', 'Soaps, shampoos and hygiene products', '/images/categories/personal-care.jpg'),
('Household Items', 'Cleaning supplies and home essentials', '/images/categories/household.jpg');

-- Insert sample suppliers
INSERT INTO suppliers (supplier_name, contact_person, email, phone, address, city, state, zip_code) VALUES
('Fresh Farm Co.', 'Rajesh Kumar', 'rajesh@freshfarm.com', '9876543210', '123 Farm Road', 'Mumbai', 'Maharashtra', '400001'),
('Dairy Products Ltd.', 'Priya Sharma', 'priya@dairyproducts.com', '9876543211', '456 Dairy Street', 'Delhi', 'Delhi', '110001'),
('Ocean Fresh Seafood', 'Amit Patel', 'amit@oceanfresh.com', '9876543212', '789 Marine Drive', 'Chennai', 'Tamil Nadu', '600001'),
('Bakery Supreme', 'Sunita Singh', 'sunita@bakerysupreme.com', '9876543213', '321 Baker Lane', 'Pune', 'Maharashtra', '411001'),
('Grocery Wholesale', 'Vikram Gupta', 'vikram@grocerywholesale.com', '9876543214', '654 Market Square', 'Bangalore', 'Karnataka', '560001'),
('Snack Foods Inc.', 'Meera Reddy', 'meera@snackfoods.com', '9876543215', '987 Industrial Area', 'Hyderabad', 'Telangana', '500001'),
('Personal Care Products', 'Rohit Jain', 'rohit@personalcare.com', '9876543216', '147 Beauty Plaza', 'Kolkata', 'West Bengal', '700001'),
('Home Essentials', 'Kavita Das', 'kavita@homeessentials.com', '9876543217', '258 Home Center', 'Ahmedabad', 'Gujarat', '380001');

-- Insert sample users
INSERT INTO users (username, email, password_hash, first_name, last_name, phone, address, city, state, zip_code, user_type) VALUES
('admin', 'admin@cashcarry.com', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'System', 'Administrator', '9999999999', '1 Admin Street', 'Mumbai', 'Maharashtra', '400001', 'admin'),
('john_doe', 'john@email.com', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'John', 'Doe', '9876543218', '123 Customer Lane', 'Mumbai', 'Maharashtra', '400002', 'customer'),
('jane_smith', 'jane@email.com', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'Jane', 'Smith', '9876543219', '456 Buyer Road', 'Delhi', 'Delhi', '110002', 'customer'),
('mike_wilson', 'mike@email.com', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'Mike', 'Wilson', '9876543220', '789 Shopper Street', 'Bangalore', 'Karnataka', '560002', 'customer'),
('sarah_brown', 'sarah@email.com', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'Sarah', 'Brown', '9876543221', '321 Consumer Ave', 'Chennai', 'Tamil Nadu', '600002', 'customer');

-- Insert sample products
INSERT INTO products (product_name, description, category_id, supplier_id, sku, barcode, price, cost_price, weight, image_url) VALUES
-- Fruits & Vegetables
('Fresh Bananas', 'Sweet and ripe bananas, 1 dozen', 1, 1, 'FV001', '1234567890123', 45.00, 35.00, 2.000, '/images/products/bananas.jpg'),
('Red Apples', 'Crisp red apples, 1 kg', 1, 1, 'FV002', '1234567890124', 120.00, 90.00, 1.000, '/images/products/red-apples.jpg'),
('Fresh Tomatoes', 'Ripe tomatoes, 1 kg', 1, 1, 'FV003', '1234567890125', 40.00, 30.00, 1.000, '/images/products/tomatoes.jpg'),
('Green Spinach', 'Fresh green spinach leaves, 500g', 1, 1, 'FV004', '1234567890126', 25.00, 18.00, 0.500, '/images/products/spinach.jpg'),
('Potatoes', 'Fresh potatoes, 2 kg', 1, 1, 'FV005', '1234567890127', 60.00, 45.00, 2.000, '/images/products/potatoes.jpg'),

-- Dairy & Eggs
('Full Cream Milk', 'Fresh full cream milk, 1 liter', 2, 2, 'DE001', '2234567890123', 55.00, 45.00, 1.030, '/images/products/milk.jpg'),
('Fresh Eggs', 'Farm fresh eggs, 12 pieces', 2, 2, 'DE002', '2234567890124', 85.00, 70.00, 0.720, '/images/products/eggs.jpg'),
('Paneer', 'Fresh cottage cheese, 200g', 2, 2, 'DE003', '2234567890125', 80.00, 65.00, 0.200, '/images/products/paneer.jpg'),
('Greek Yogurt', 'Thick greek yogurt, 400g', 2, 2, 'DE004', '2234567890126', 120.00, 95.00, 0.400, '/images/products/yogurt.jpg'),
('Butter', 'Salted butter, 100g', 2, 2, 'DE005', '2234567890127', 65.00, 50.00, 0.100, '/images/products/butter.jpg'),

-- Meat & Seafood
('Chicken Breast', 'Boneless chicken breast, 500g', 3, 3, 'MS001', '3234567890123', 180.00, 140.00, 0.500, '/images/products/chicken-breast.jpg'),
('Fresh Prawns', 'Large fresh prawns, 250g', 3, 3, 'MS002', '3234567890124', 320.00, 250.00, 0.250, '/images/products/prawns.jpg'),
('Fish Fillets', 'Fresh fish fillets, 500g', 3, 3, 'MS003', '3234567890125', 280.00, 220.00, 0.500, '/images/products/fish-fillets.jpg'),

-- Bakery
('White Bread', 'Fresh white bread loaf', 4, 4, 'BK001', '4234567890123', 35.00, 25.00, 0.400, '/images/products/white-bread.jpg'),
('Chocolate Cake', 'Rich chocolate cake, 500g', 4, 4, 'BK002', '4234567890124', 250.00, 180.00, 0.500, '/images/products/chocolate-cake.jpg'),
('Dinner Rolls', 'Soft dinner rolls, 6 pieces', 4, 4, 'BK003', '4234567890125', 45.00, 32.00, 0.300, '/images/products/dinner-rolls.jpg'),

-- Pantry Staples
('Basmati Rice', 'Premium basmati rice, 5 kg', 5, 5, 'PS001', '5234567890123', 450.00, 350.00, 5.000, '/images/products/basmati-rice.jpg'),
('Cooking Oil', 'Refined cooking oil, 1 liter', 5, 5, 'PS002', '5234567890124', 135.00, 110.00, 0.920, '/images/products/cooking-oil.jpg'),
('Wheat Flour', 'Whole wheat flour, 2 kg', 5, 5, 'PS003', '5234567890125', 85.00, 65.00, 2.000, '/images/products/wheat-flour.jpg'),
('Sugar', 'White sugar, 1 kg', 5, 5, 'PS004', '5234567890126', 45.00, 35.00, 1.000, '/images/products/sugar.jpg'),
('Salt', 'Iodized salt, 1 kg', 5, 5, 'PS005', '5234567890127', 25.00, 18.00, 1.000, '/images/products/salt.jpg'),

-- Snacks & Beverages
('Potato Chips', 'Crispy potato chips, 100g', 6, 6, 'SB001', '6234567890123', 35.00, 25.00, 0.100, '/images/products/potato-chips.jpg'),
('Coca Cola', 'Coca Cola soft drink, 500ml', 6, 6, 'SB002', '6234567890124', 40.00, 30.00, 0.500, '/images/products/coca-cola.jpg'),
('Chocolate Cookies', 'Chocolate chip cookies, 200g', 6, 6, 'SB003', '6234567890125', 65.00, 48.00, 0.200, '/images/products/cookies.jpg'),
('Orange Juice', 'Fresh orange juice, 1 liter', 6, 6, 'SB004', '6234567890126', 85.00, 65.00, 1.020, '/images/products/orange-juice.jpg'),

-- Personal Care
('Shampoo', 'Herbal shampoo, 200ml', 7, 7, 'PC001', '7234567890123', 125.00, 95.00, 0.200, '/images/products/shampoo.jpg'),
('Body Soap', 'Moisturizing body soap, 100g', 7, 7, 'PC002', '7234567890124', 45.00, 32.00, 0.100, '/images/products/body-soap.jpg'),
('Toothpaste', 'Fluoride toothpaste, 100g', 7, 7, 'PC003', '7234567890125', 85.00, 65.00, 0.100, '/images/products/toothpaste.jpg'),
('Face Wash', 'Gentle face wash, 150ml', 7, 7, 'PC004', '7234567890126', 165.00, 125.00, 0.150, '/images/products/face-wash.jpg'),

-- Household Items
('Dish Soap', 'Liquid dish soap, 500ml', 8, 8, 'HH001', '8234567890123', 75.00, 55.00, 0.500, '/images/products/dish-soap.jpg'),
('Toilet Paper', 'Soft toilet paper, 4 rolls', 8, 8, 'HH002', '8234567890124', 120.00, 90.00, 0.500, '/images/products/toilet-paper.jpg'),
('All-Purpose Cleaner', 'Multi-surface cleaner, 500ml', 8, 8, 'HH003', '8234567890125', 95.00, 70.00, 0.500, '/images/products/cleaner.jpg');

-- Insert inventory data for all products
INSERT INTO inventory (product_id, quantity_in_stock, minimum_stock_level, maximum_stock_level, reorder_point, location) VALUES
(1, 150, 20, 500, 50, 'A1-01'), (2, 200, 15, 400, 40, 'A1-02'), (3, 180, 25, 600, 60, 'A1-03'),
(4, 100, 10, 300, 25, 'A1-04'), (5, 250, 30, 800, 80, 'A1-05'), (6, 300, 40, 1000, 100, 'B1-01'),
(7, 120, 15, 400, 35, 'B1-02'), (8, 80, 10, 200, 25, 'B1-03'), (9, 150, 20, 500, 50, 'B1-04'),
(10, 200, 25, 600, 60, 'B1-05'), (11, 90, 12, 300, 30, 'C1-01'), (12, 60, 8, 200, 20, 'C1-02'),
(13, 75, 10, 250, 25, 'C1-03'), (14, 180, 20, 600, 50, 'D1-01'), (15, 220, 25, 700, 70, 'D1-02'),
(16, 140, 18, 500, 45, 'D1-03'), (17, 500, 50, 2000, 150, 'E1-01'), (18, 300, 30, 1000, 80, 'E1-02'),
(19, 400, 40, 1500, 120, 'E1-03'), (20, 350, 35, 1200, 100, 'E1-04'), (21, 280, 28, 900, 75, 'E1-05'),
(22, 200, 20, 600, 60, 'F1-01'), (23, 250, 25, 800, 75, 'F1-02'), (24, 180, 18, 600, 50, 'F1-03'),
(25, 160, 16, 500, 45, 'F1-04'), (26, 220, 22, 700, 65, 'G1-01'), (27, 300, 30, 1000, 90, 'G1-02'),
(28, 180, 18, 600, 50, 'G1-03'), (29, 250, 25, 800, 70, 'G1-04'), (30, 200, 20, 700, 60, 'H1-01'),
(31, 150, 15, 500, 40, 'H1-02'), (32, 180, 18, 600, 50, 'H1-03');

-- Insert sample orders
INSERT INTO orders (user_id, order_number, order_status, total_amount, tax_amount, shipping_amount, final_amount, shipping_address, billing_address) VALUES
(2, 'ORD001', 'delivered', 285.00, 25.65, 50.00, 360.65, '123 Customer Lane, Mumbai, Maharashtra, 400002', '123 Customer Lane, Mumbai, Maharashtra, 400002'),
(3, 'ORD002', 'processing', 420.00, 37.80, 50.00, 507.80, '456 Buyer Road, Delhi, Delhi, 110002', '456 Buyer Road, Delhi, Delhi, 110002'),
(4, 'ORD003', 'shipped', 195.00, 17.55, 50.00, 262.55, '789 Shopper Street, Bangalore, Karnataka, 560002', '789 Shopper Street, Bangalore, Karnataka, 560002'),
(5, 'ORD004', 'confirmed', 340.00, 30.60, 50.00, 420.60, '321 Consumer Ave, Chennai, Tamil Nadu, 600002', '321 Consumer Ave, Chennai, Tamil Nadu, 600002'),
(2, 'ORD005', 'pending', 155.00, 13.95, 50.00, 218.95, '123 Customer Lane, Mumbai, Maharashtra, 400002', '123 Customer Lane, Mumbai, Maharashtra, 400002');

-- Insert sample order items
INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price) VALUES
-- Order 1 items
(1, 1, 2, 45.00, 90.00), (1, 6, 2, 55.00, 110.00), (1, 14, 1, 35.00, 35.00), (1, 22, 2, 25.00, 50.00),
-- Order 2 items
(2, 11, 1, 180.00, 180.00), (2, 17, 1, 450.00, 450.00), (2, 2, 1, 120.00, 120.00),
-- Order 3 items
(3, 7, 1, 85.00, 85.00), (3, 26, 1, 125.00, 125.00), (3, 20, 1, 35.00, 35.00),
-- Order 4 items
(4, 12, 1, 320.00, 320.00), (4, 15, 1, 250.00, 250.00), (4, 23, 1, 40.00, 40.00),
-- Order 5 items
(5, 3, 2, 40.00, 80.00), (5, 9, 1, 80.00, 80.00), (5, 27, 1, 45.00, 45.00);

-- Insert sample payments
INSERT INTO payments (order_id, payment_method, payment_status, amount, transaction_id, payment_gateway) VALUES
(1, 'credit_card', 'completed', 360.65, 'TXN001234567', 'razorpay'),
(2, 'upi', 'completed', 507.80, 'UPI001234567', 'phonepe'),
(3, 'debit_card', 'completed', 262.55, 'TXN001234568', 'paytm'),
(4, 'net_banking', 'completed', 420.60, 'NBK001234567', 'razorpay'),
(5, 'cash_on_delivery', 'pending', 218.95, NULL, NULL);

-- Insert sample shopping cart items
INSERT INTO shopping_cart (user_id, product_id, quantity) VALUES
(2, 4, 2), (2, 18, 1), (2, 25, 1),
(3, 8, 3), (3, 13, 1),
(4, 16, 2), (4, 21, 5),
(5, 5, 1), (5, 19, 2), (5, 28, 1);

-- Insert sample product reviews
INSERT INTO product_reviews (product_id, user_id, rating, review_text, is_verified_purchase) VALUES
(1, 2, 5, 'Very fresh and sweet bananas. Great quality!', TRUE),
(6, 2, 4, 'Good quality milk, fresh and creamy.', TRUE),
(11, 3, 5, 'Excellent chicken breast, very tender and fresh.', TRUE),
(17, 4, 4, 'Good quality basmati rice, cooks well.', TRUE),
(22, 2, 5, 'Best potato chips I have had in a while!', TRUE),
(26, 5, 4, 'Great shampoo, leaves hair soft and manageable.', TRUE),
(2, 3, 5, 'Crisp and juicy apples, kids love them!', TRUE),
(7, 4, 4, 'Fresh eggs, perfect for breakfast.', TRUE),
(14, 5, 3, 'Bread is okay, could be softer.', TRUE),
(23, 2, 5, 'Refreshing cola, perfect for hot days.', TRUE);

-- Update some order totals to match the order items
UPDATE orders SET 
    total_amount = (SELECT SUM(total_price) FROM order_items WHERE order_id = orders.order_id),
    final_amount = total_amount + tax_amount + shipping_amount - discount_amount
WHERE order_id IN (1, 2, 3, 4, 5);

-- Create some sample data for testing low stock alerts
UPDATE inventory SET quantity_in_stock = 5 WHERE product_id IN (12, 13); -- Low stock items
UPDATE inventory SET quantity_in_stock = 0 WHERE product_id = 32; -- Out of stock item

-- Display some verification queries
SELECT 'Total Categories:' as Info, COUNT(*) as Count FROM categories
UNION ALL
SELECT 'Total Products:', COUNT(*) FROM products
UNION ALL
SELECT 'Total Users:', COUNT(*) FROM users
UNION ALL
SELECT 'Total Orders:', COUNT(*) FROM orders
UNION ALL
SELECT 'Total Suppliers:', COUNT(*) FROM suppliers
UNION ALL
SELECT 'Active Products:', COUNT(*) FROM products WHERE is_active = TRUE
UNION ALL
SELECT 'Low Stock Items:', COUNT(*) FROM inventory WHERE quantity_in_stock <= reorder_point;

-- Insert sample coupons
INSERT INTO coupons (coupon_code, description, discount_type, discount_value, minimum_order_amount, maximum_discount_amount, usage_limit, valid_from, valid_until) VALUES
('WELCOME10', 'Welcome discount for new customers', 'percentage', 10.00, 500.00, 100.00, 100, '2024-01-01', '2024-12-31'),
('SAVE50', 'Flat 50 rupees off', 'fixed', 50.00, 300.00, NULL, 200, '2024-01-01', '2024-12-31'),
('BULK20', '20% off on bulk orders', 'percentage', 20.00, 2000.00, 500.00, 50, '2024-01-01', '2024-12-31');

-- Test stored procedures
CALL GetLowStockProducts();

-- Test product search
CALL SearchProducts('fresh', NULL, NULL, NULL, 'name', 'ASC', 10, 0);
