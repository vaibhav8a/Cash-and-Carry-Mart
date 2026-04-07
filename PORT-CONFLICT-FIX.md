# 🎯 PORT 5000 IS IN USE - KILLING IT NOW

You have something already running on port 5000. Let's kill it and start fresh.

## STEP 1: Kill Whatever is on Port 5000
```bash
sudo lsof -ti:5000 | xargs sudo kill -9
```

## STEP 2: Verify Port is Free
```bash
lsof -i :5000
```
**Should show nothing (empty output)**

## STEP 3: Start Simple Server on Different Port
Let's use port 5001 instead:

```bash
# Edit the simple-server.js file
# Change line: const PORT = 5000;
# To: const PORT = 5001;
```

Or just run this:
```bash
sed -i '' 's/const PORT = 5000;/const PORT = 5001;/' simple-server.js
```

## STEP 4: Start Server on Port 5001
```bash
node simple-server.js
```

**Should see:**
```
Starting server...
✅ Server running on http://localhost:5001
```

## STEP 5: Update Frontend to Use Port 5001

Edit `src/services/api.js` and change:
```javascript
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';
```

## STEP 6: Test New Server
```bash
curl http://localhost:5001/api/test
```

**Should return:** `{"success":true,"message":"Server is working!"}`

## STEP 7: Refresh Frontend
Press Ctrl+Shift+R in browser and try register again.

---

**OR ALTERNATIVE: Just kill the process and use port 5000:**

```bash
# Kill everything on port 5000
sudo pkill -f "node.*5000"
sudo pkill -f "npm.*start"

# Then try again
node simple-server.js
```

**DO THE PORT KILL COMMANDS FIRST!**