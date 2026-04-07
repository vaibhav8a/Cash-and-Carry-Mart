# 🎯 FOUND THE CULPRIT! Killing Process 29727

## The process using port 5000:
- **Process:** ControlCe (ControlCenter - macOS service)
- **PID:** 29727
- **User:** vaibhavsrivastava

## KILL IT NOW:

```bash
sudo kill -9 29727
```

## Then verify it's gone:
```bash
lsof -i :5000
```
**Should show nothing now**

## Now start your server:
```bash
node simple-server.js
```

**Should see:**
```
Starting server...
✅ Server running on http://localhost:5000
✅ Test URL: http://localhost:5000/api/test
```

## Test it works:
```bash
curl http://localhost:5000/api/test
```

**Should return:** `{"success":true,"message":"Server is working!"}`

## Then refresh browser and try register!

---

**If ControlCenter keeps taking the port back, use a different port:**

Edit `simple-server.js` and change:
```javascript
const PORT = 5001;  // Instead of 5000
```

And update frontend `src/services/api.js`:
```javascript
const API_URL = 'http://localhost:5001/api';
```