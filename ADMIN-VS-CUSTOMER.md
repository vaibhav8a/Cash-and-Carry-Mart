# 🔐 ADMIN vs CUSTOMER DIFFERENCES

## 👨‍💼 **ADMIN USER:**

### **Login Credentials:**
- **Email:** `admin@cashcarry.com`
- **Password:** `secret`

### **What Admin Can Access:**
- ✅ **Admin Dashboard** (`/admin`)
  - View all orders from all customers
  - See user statistics and analytics
  - Monitor low stock products
  - Revenue overview
  - Quick management actions

- ✅ **Everything Customers Can Do:**
  - Browse products
  - Add to cart
  - Place orders
  - View their own orders

### **Admin Dashboard Features:**
- 📊 **Stats Cards:** Products, Orders, Users, Revenue
- 📋 **Recent Orders:** All orders from all customers
- ⚠️ **Low Stock Alerts:** Products running low
- 🎛️ **Quick Actions:** Management buttons
- 📈 **Analytics:** Business overview

---

## 🛒 **REGULAR CUSTOMER:**

### **Login Credentials:**
- **Any registered user** (e.g., user you registered)

### **What Customers Can Access:**
- ✅ **Products Page:** Browse and add to cart
- ✅ **Shopping Cart:** View cart items
- ✅ **Checkout:** Place orders
- ✅ **My Orders:** View ONLY their own orders
- ✅ **Profile:** Manage account

### **Customer Restrictions:**
- ❌ **Cannot access** `/admin` route
- ❌ **Cannot see** other customers' orders
- ❌ **Cannot view** analytics or stats
- ❌ **No management** features

---

## 🔍 **KEY DIFFERENCES:**

| Feature | Admin | Customer |
|---------|-------|----------|
| **Dashboard** | ✅ Admin Dashboard | ❌ No special dashboard |
| **View All Orders** | ✅ All customers' orders | ❌ Only their own orders |
| **Analytics** | ✅ Business stats | ❌ No analytics |
| **User Management** | ✅ Can see user stats | ❌ No user access |
| **Product Management** | ✅ Stock monitoring | ❌ Browse only |
| **Revenue Data** | ✅ Financial overview | ❌ No revenue access |

---

## 🚀 **HOW TO TEST:**

### **Test as Admin:**
1. Login with `admin@cashcarry.com` / `secret`
2. Visit `/admin` - should see dashboard
3. Can also shop like normal customer

### **Test as Customer:**
1. Login with any regular account
2. Try visiting `/admin` - should be blocked
3. Can only see personal orders

---

**The main difference: Admin gets a special dashboard with business overview and can see ALL data, while customers only see their own information! 👨‍💼 vs 🛒**