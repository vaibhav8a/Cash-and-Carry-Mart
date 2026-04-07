# 🔥 CRITICAL FIXES NEEDED - COMPLETE GUIDE ✅

## 🚨 Main Issues:

1. **Backend returning 500 errors** - Server crashes on login/register
2. **Wrong port** - Frontend calling 5001 instead of 5000
3. **API functions** - Fixed now

## ✅ What I Just Fixed:

### **src/services/api.js - Completely Rewritten**
- ✅ Clean export structure
- ✅ All API functions defined properly
- ✅ Correct base URL (http://localhost:5000/api)
- ✅ Token interceptor working

## 🔧 CRITICAL: Check Backend Console

### **Look at your backend terminal for errors like:**
```
💥 Login error: Error: ...
💥 Registration error: Error: ...
Error: ER_NO_SUCH_TABLE: Table 'cash_carry_mart.users' doesn't exist
```

## 🎯 Quick Fix Steps:

### **Step 1: Restart Backend**
```bash
cd backend
# Stop with Ctrl+C
npm start
```

**Should see:**
```
Server running on port 5000  ← Must be 5000!
Database connected successfully
✅ Auth routes loaded
✅ Orders route loaded
```

### **Step 2: Check Database Tables Exist**

Run this in MySQL:
```sql
USE cash_carry_mart;

-- Check if tables exist
SHOW TABLES;

-- Should see:
-- +---------------------------+
-- | Tables_in_cash_carry_mart |
-- +---------------------------+
-- | cart_items                 |
-- | categories                 |
-- | order_items                |
-- | orders                     |
-- | products                   |
-- | users                      |
-- +---------------------------+
```

### **Step 3: If Users Table Missing, Create It**

```sql
CREATE TABLE IF NOT EXISTS users (
  user_id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  role ENUM('customer', 'admin') DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### **Step 4: Refresh Frontend**

Hard refresh: **Ctrl+Shift+R** (Windows) or **Cmd+Shift+R** (Mac)

### **Step 5: Try Register Again**

1. Go to http://localhost:3000/register
2. Fill in form
3. Click Register
4. **Watch backend console for errors**

## 🔍 Common Backend Errors & Fixes:

### **Error: "Table 'users' doesn't exist"**
**Fix:** Run the CREATE TABLE SQL above

### **Error: "ER_ACCESS_DENIED_ERROR"**
**Fix:** Check MySQL credentials in backend/.env or database.js
```javascript
user: 'root',
password: 'root',  // Your MySQL password
port: 3307,        // Your MySQL port
```

### **Error: "Cannot find module 'bcryptjs'"**
**Fix:**
```bash
cd backend
npm install bcryptjs
```

### **Error: "Cannot find module 'jsonwebtoken'"**
**Fix:**
```bash
cd backend
npm install jsonwebtoken
```

### **Error: "Port 5000 already in use"**
**Fix:**
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
# Then restart
npm start
```

## 📊 Test Backend Directly:

### **Test 1: Server Running**
```bash
curl http://localhost:5000/api/auth/test
```
**Should return:** Some response (not 404)

### **Test 2: Register**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123",
    "first_name": "Test",
    "last_name": "User"
  }'
```

**Should return:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "token": "...",
    "user": {...}
  }
}
```

**If you get 500 error, check backend console for the actual error!**

## 🎯 Checklist:

- [ ] Backend running on port **5000** (not 5001)
- [ ] MySQL running and accessible
- [ ] Database `cash_carry_mart` exists
- [ ] Table `users` exists with correct schema
- [ ] Backend shows "Database connected successfully"
- [ ] Backend shows "✅ Auth routes loaded"
- [ ] No errors in backend console
- [ ] Frontend refreshed (Ctrl+Shift+R)
- [ ] Can access http://localhost:3000

## 🔥 Quick Database Setup:

If starting fresh:

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS cash_carry_mart;
USE cash_carry_mart;

-- Create users table
CREATE TABLE users (
  user_id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  role ENUM('customer', 'admin') DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email)
);

-- Verify
SELECT * FROM users;
```

---

**MOST IMPORTANT: Check your backend console for the actual error message!**

The 500 errors mean the backend is crashing. Look at the backend terminal to see why!