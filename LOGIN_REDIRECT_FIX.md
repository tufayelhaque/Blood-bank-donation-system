# Login Redirect Troubleshooting Guide

## Issue
After login, the page is not redirecting to the dashboard at `http://localhost/red-life/frontend/dashboard.html`

## Root Causes & Solutions

### 1. Check Backend is Running (Port 5000)
**Command:**
```bash
cd c:\xampp\htdocs\red-life\backend
npm run dev
```

**Expected Output:**
```
Server running on http://localhost:5000
```

**If port is in use:**
```bash
# Find process on port 5000
netstat -ano | findstr :5000

# Kill that process (replace PID with the number)
taskkill /PID [PID] /F
```

### 2. Check MySQL is Running
- Open XAMPP Control Panel
- Ensure **MySQL** shows green indicator
- If not running, click "Start" next to MySQL

### 3. Debug Login in Browser
**Step 1:** Open `http://localhost/red-life/frontend/login.html`

**Step 2:** Open Browser Developer Tools (`F12`)

**Step 3:** Go to **Console** tab and enter test credentials:
```javascript
// Test if admin user exists in database
// Use these credentials:
// Email: admin@redlife.com
// Password: admin123
```

**Step 4:** Check the **Network** tab while logging in:
1. Click "Login" button
2. Look for request to `localhost:5000/api/auth/login`
3. Check the response:
   - Should show `"success": true`
   - Should include `"role": "admin"`
   - Should include a `token`

**Expected Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGc...",
  "user": {
    "id": 1,
    "name": "System Administrator",
    "email": "admin@redlife.com",
    "role": "admin"
  }
}
```

### 4. Check Browser Console for Errors
**In Developer Tools Console, you should see:**
```
Login response: {success: true, message: "Login successful", ...}
User role: admin
```

**If you see errors, note them down and check Step 5-7 below.**

### 5. Verify localStorage is Being Set
**In Console, type:**
```javascript
// Check if token is stored
console.log(localStorage.getItem('token'));

// Check if user is stored
console.log(JSON.parse(localStorage.getItem('user')));
```

**Expected Output:**
- Token should be a long string starting with `eyJ...`
- User should be: `{id: 1, name: "System Administrator", email: "admin@redlife.com", role: "admin"}`

### 6. Clear Cache & Try Again
**Option A: Clear everything**
```javascript
// In browser console:
localStorage.clear();
sessionStorage.clear();
```
Then refresh and try login again.

**Option B: Clear site data in Chrome**
1. Press `F12` (DevTools)
2. Right-click on the page
3. Select "Inspect"
4. Go to **Application** tab
5. Click **Storage** > **Cookies** > `http://localhost`
6. Delete all cookies
7. Go to **Local Storage** > `http://localhost`
8. Clear all entries

### 7. Verify Admin Account Exists
**Using phpMyAdmin:**
1. Go to `http://localhost/phpmyadmin`
2. Select database `red_life_db`
3. Click table `users`
4. Look for user with email `admin@redlife.com`
5. Verify `role` column = `admin`

**If admin account doesn't exist, run this SQL in phpMyAdmin:**
```sql
-- Create admin user with password: admin123
INSERT INTO users (name, email, password_hash, phone, role, division, district, blood_group, is_active) 
VALUES (
  'System Administrator',
  'admin@redlife.com',
  '$2a$10$J.BZ3OPvY.Fk2pNBBdW6HeUjVJSuUqLaHcMLHnfKt7P4M8x3e1QBi',
  '01700000001',
  'admin',
  'Dhaka',
  'Dhaka',
  'O+',
  TRUE
);
```

### 8. Test Complete Login Flow
1. **Clear localStorage:**
   ```javascript
   localStorage.clear(); sessionStorage.clear();
   ```

2. **Go to login page:** `http://localhost/red-life/frontend/login.html`

3. **Enter credentials:**
   - Email: `admin@redlife.com`
   - Password: `admin123`

4. **Check each step:**
   - [ ] Loading spinner appears
   - [ ] "Login successful!" toast message appears
   - [ ] Browser redirects after 500ms
   - [ ] URL changes to `http://localhost/red-life/frontend/dashboard.html`
   - [ ] Dashboard loads with user menu showing admin email

### 9. Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| 404 on `/api/auth/login` | Backend not running or port 5000 blocked |
| `"Invalid email or password"` | Admin account doesn't exist or wrong credentials |
| Dashboard loads but shows "Unauthorized" | User role not properly stored in localStorage |
| Redirect to wrong URL | Check path detection logic, clear cache completely |
| API returns 500 error | Check backend logs: `npm run dev` terminal |
| CORS error in console | Restart backend server: `npm run dev` |

### 10. Verify All Services Running

**Create a test batch file** `c:\xampp\htdocs\red-life\TEST_SETUP.bat`:
```batch
@echo off
echo Checking XAMPP Services...
echo.
echo 1. MySQL Status:
netstat -ano | findstr :3306 && echo   ✓ MySQL running on port 3306 || echo   ✗ MySQL NOT running

echo.
echo 2. Backend Node Status:
netstat -ano | findstr :5000 && echo   ✓ Backend running on port 5000 || echo   ✗ Backend NOT running

echo.
echo 3. Apache Status:
netstat -ano | findstr :80 && echo   ✓ Apache running on port 80 || echo   ✗ Apache NOT running

echo.
echo 4. Testing API:
curl -X GET http://localhost:5000/api/health
echo.
echo Done!
pause
```

### 11. If Still Not Working

**Please provide us with:**
1. The exact error message from browser console (take screenshot)
2. The response from `localhost:5000/api/auth/login` in Network tab (screenshot)
3. What happens on the login page (does spinner appear? does it redirect?)
4. The URL shown in address bar after clicking login

---

## Quick Test Commands

Run these in PowerShell:

```powershell
# Test backend API
Invoke-WebRequest -Uri "http://localhost:5000/api/health" -Method GET

# Test database connection
mysql -h localhost -u root -e "SELECT VERSION();"

# Check if port 5000 is in use
Get-NetTCPConnection -LocalPort 5000 2>$null | ForEach-Object { Get-Process -Id $_.OwningProcess }
```

---

## Solution Summary

✅ **What I Fixed:**
1. Added `auth.js` to login.html (was missing)
2. Improved path detection for redirects
3. Added console logging for debugging
4. Fixed user data storage in localStorage during registration
5. Added proper error handling and validation

✅ **Updated Files:**
- `frontend/login.html` - Added auth.js, improved redirect logic, added console logging
- `frontend/register.html` - Fixed redirect paths, added user storage
- `frontend/js/auth.js` - All functions implemented
- `frontend/js/dashboard.js` - Admin role checking works
- `backend/controllers/authController.js` - Returns user object with role

✅ **Next Steps:**
1. Reload the login page (`Ctrl+F5` to hard refresh)
2. Try login with admin credentials (admin@redlife.com / admin123)
3. Check the console (F12) for the "Login response" message
4. Verify redirect happens and dashboard loads

If you still have issues, check the **Common Issues & Fixes** table above or run the **TEST_SETUP.bat** file to verify all services are running correctly.
