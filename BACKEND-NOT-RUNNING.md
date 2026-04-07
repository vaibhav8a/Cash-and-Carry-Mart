# 🚨 BACKEND NOT RUNNING OR CORS NOT WORKING!

## Issue: CORS Error = Backend Problem

The error means:
1. Backend isn't running
2. Backend didn't load new CORS config
3. CORS package not installed

## 🔧 IMMEDIATE FIX:

### **Step 1: Stop Everything**
```bash
# In backend terminal, press Ctrl+C to stop
```

### **Step 2: Install CORS Package**
```bash
cd backend
npm install cors
```

### **Step 3: Verify server.js Was Updated**
Check if `backend/server.js` has this at the top:

```javascript
const cors = require('cors');

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### **Step 4: Start Backend Fresh**
```bash
cd backend
npm start
```

**MUST SEE:**
```
🚀 Starting Cash & Carry Mart Backend...
📡 CORS enabled for localhost:3000
✅ Server running on http://localhost:5000
✅ API available at http://localhost:5000/api
Database connected successfully
```

### **Step 5: Test Backend is Running**

Open NEW terminal and run:
```bash
curl http://localhost:5000/api/health
```

**Should return:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "..."
}
```

**If you get "Connection refused" = Backend NOT running!**

### **Step 6: Test CORS from Browser**

Open browser console (F12) on http://localhost:3000 and run:
```javascript
fetch('http://localhost:5000/api/health')
  .then(r => r.json())
  .then(console.log)
```

**Should log:** `{success: true, message: "Server is running", ...}`

**If you get CORS error = Backend not configured correctly**

## 🔍 Debug Steps:

### **Check 1: Is Backend Running?**
```bash
lsof -i :5000
```

**If nothing shows = Backend NOT running**

### **Check 2: What's in backend/server.js?**
```bash
head -n 20 backend/server.js
```

**Should show:**
```javascript
const express = require('express');
const cors = require('cors');
...
app.use(cors({...}));
```

### **Check 3: Is CORS installed?**
```bash
cd backend
npm list cors
```

**Should show:** `cors@x.x.x`

**If not found:**
```bash
npm install cors
```

## 🎯 Most Common Issues:

### **Issue 1: Backend Not Running**
**Symptom:** `net::ERR_FAILED` or `Connection refused`

**Fix:**
```bash
cd backend
npm start
```

### **Issue 2: CORS Package Not Installed**
**Symptom:** Backend crashes on start with "Cannot find module 'cors'"

**Fix:**
```bash
cd backend
npm install cors
npm start
```

### **Issue 3: Wrong Port**
**Symptom:** Backend runs on 5001 instead of 5000

**Fix:** In backend/server.js, make sure:
```javascript
const PORT = process.env.PORT || 5000;
```

### **Issue 4: Old server.js Still There**
**Symptom:** Backend starts but no CORS logs

**Fix:** The file might not have updated. Manually edit `backend/server.js`:

```javascript
const express = require('express');
const cors = require('cors');
const db = require('./config/database');

const app = express();
const PORT = 5000;

// CORS MUST BE FIRST!!!
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());

// ... rest of your routes ...

app.listen(PORT, () => {
  console.log(`Server on port ${PORT}`);
});
```

## ✅ Checklist:

- [ ] Backend folder has `node_modules/cors/` directory
- [ ] `npm list cors` shows cors is installed
- [ ] `backend/server.js` has `app.use(cors({...}))`
- [ ] Backend terminal shows "Server running on port 5000"
- [ ] `curl http://localhost:5000/api/health` returns JSON
- [ ] No "Connection refused" errors
- [ ] Backend console shows startup messages

## 🚀 Quick Full Reset:

```bash
# Stop backend (Ctrl+C)

# Reinstall dependencies
cd backend
rm -rf node_modules
npm install

# Install cors specifically
npm install cors

# Start backend
npm start
```

**Then refresh frontend and try again!**

---

**TL;DR:**
1. `cd backend`
2. `npm install cors`
3. `npm start`
4. Make sure you see startup messages
5. Test with `curl http://localhost:5000/api/health`
6. If works, refresh frontend and try register again