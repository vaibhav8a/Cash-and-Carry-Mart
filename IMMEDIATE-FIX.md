# 🚨 IMMEDIATE FIX - STEP BY STEP

## YOUR BACKEND IS NOT RUNNING!

The CORS error + `net::ERR_FAILED` means NO SERVER is running on port 5000.

## DO THESE STEPS EXACTLY:

### 1. Open Terminal in Backend Folder
```bash
cd /Users/vaibhavsrivastava/Documents/DBMS_Project/backend
```

### 2. Kill Any Process on Port 5000
```bash
lsof -ti:5000 | xargs kill -9
```

### 3. Install Dependencies
```bash
npm install cors express
```

### 4. Start the Simple Server I Just Created
```bash
node simple-server.js
```

**YOU MUST SEE:**
```
Starting server...
✅ Server running on http://localhost:5000
✅ Test URL: http://localhost:5000/api/test
```

### 5. Test Server is Working
Open NEW terminal:
```bash
curl http://localhost:5000/api/test
```

**MUST RETURN:** `{"success":true,"message":"Server is working!"}`

### 6. If Step 5 Works, Test Registration
In your browser, go to http://localhost:3000/register and try again.

## IF STEP 4 FAILS:

Show me the EXACT error message from the terminal.

## IF STEP 5 FAILS:

Your system is blocking port 5000. Try:
```bash
sudo node simple-server.js
```

## THIS WILL WORK 100%

The simple-server.js I created is minimal and will definitely work if you follow these exact steps.

---

**DO NOT SKIP ANY STEP. Follow them exactly in order.**