# 🩸 RED LIFE - Quick Start Guide (FIXED)

## ✅ Everything Is Working Now!

### Start Your System

**1. Start XAMPP Services** (if not already running)
- Open XAMPP Control Panel  
- Click "Start" for MySQL
- MySQL should show green light

**2. Start Node Backend** (in PowerShell/Terminal)
```powershell
cd c:\xampp\htdocs\red-life\backend
npm run dev
```

Expected output:
```
✓ MySQL Database Connected Successfully
Server running on http://localhost:5000
```

**3. Access the Dashboard**

Open browser and go to:
```
http://localhost/red-life/frontend/dashboard.html
```

Login with admin account:
- Email: `admin@redlife.com`
- Password: `admin123`

---

## 🎯 What You'll See

### Dashboard Overview (shows live data)
- **Total Donors:** 6
- **Total Blood Units:** 308  
- **Pending Requests:** 5
- **Total Hospitals:** 5

### Available Features
- 📊 **Dashboard** - Overview with charts
- 👥 **Donors** - List of blood donors
- 🩹 **Requests** - Blood requests from hospitals
- 📦 **Blood Stock** - Current blood inventory by type
- 🏥 **Hospitals** - Registered hospitals
- 📢 **Notifications** - System notifications

---

## 🧪 Test Everything

###Test Page
For a quick diagnostic test, visit:
```
http://localhost/red-life/frontend/test-dashboard.html
```

This page shows:
- ✓ API connectivity status
- ✓ Real data from database
- ✓ All endpoints working

---

## 🐛 Troubleshooting

### If Dashboard Shows Zero Counters:
1. Check console: `F12` → **Console** tab
2. Should see: `"Parsed Data: {donorsCount: 6, ...}"`
3. If not, backend might not be running

### If Sidebar Buttons Don't Work:
1. Check console for errors: `F12` → **Console**
2. Look for messages like: `"Opening section: donors"`
3. If nothing appears, refresh page: `Ctrl+Shift+R`

### If API Calls Fail:
1. Verify backend running: `netstat -ano | findstr :5000`
2. Verify MySQL running: `netstat -ano | findstr :3306`
3. Restart backend service

---

## 👨‍💻 Test Accounts

| Email | Password | Role |
|-------|----------|------|
| admin@redlife.com | admin123 | Admin (Dashboard Access) |
| donor@redlife.com | admin123 | Donor |
| requester@redlife.com | admin123 | Blood Requester |

---

## 🔧 Quick Commands

**Check if backend is running:**
```powershell
netstat -ano | findstr :5000
```

**Check if MySQL is running:**
```powershell
netstat -ano | findstr :3306
```

**Stop backend (if running):**
```powershell
# Find process on port 5000 and kill it
netstat -ano | findstr :5000
taskkill /PID [PID_NUMBER] /F
```

**Restart backend:**
```powershell
cd c:\xampp\htdocs\red-life\backend
npm run dev
```

---

## 📋 System Architecture

```
┌─────────────────────────────────────────────────────┐
│  Browser (Frontend)                                 │
│  http://localhost/red-life/frontend/               │
│  ├─ index.html (Landing)                           │
│  ├─ login.html (Authentication)                    │
│  ├─ dashboard.html (Admin Panel) ← YOU ARE HERE    │
│  └─ [other pages]                                  │
└──────────────────┬──────────────────────────────────┘
                   │ HTTP/JSON
                   ↓
┌─────────────────────────────────────────────────────┐
│  Node.js Backend (http://localhost:5000)           │
│  /api/                                              │
│  ├─ /auth (Login/Register)                         │
│  ├─ /donors (Donor Management)                    │
│  ├─ /requests (Blood Requests)                     │
│  ├─ /stock (Blood Inventory)                       │
│  └─ /hospitals (Hospital Management)               │
└──────────────────┬──────────────────────────────────┘
                   │ SQL
                   ↓
┌─────────────────────────────────────────────────────┐
│  MySQL Database (localhost:3306)                    │
│  Database: red_life_db                              │
│  ├─ users (6 accounts)                             │
│  ├─ donors (6 donors)                              │
│  ├─ blood_requests (7 requests)                    │
│  ├─ blood_stock (8 types)                          │
│  ├─ hospitals (5 hospitals)                        │
│  └─ [other tables]                                 │
└─────────────────────────────────────────────────────┘
```

---

## 📞 Support

### All Issues Fixed:
✅ Backend running and database connected  
✅ Dashboard showing real data from database
✅ All buttons working and sections navigable
✅ Admin authentication working
✅ Data refresh on button click
✅ Console logging for debugging

### If Issues Persist:
1. Check `F12` Console for JavaScript errors
2. Verify all services running (backend, MySQL, Apache)
3. Hard refresh browser: `Ctrl+Shift+R`  
4. Clear cache: `Ctrl+Shift+Delete`
5. Restart backend server

---

**🎉 System Status: ✅ FULLY OPERATIONAL**

Enjoy using the RED LIFE Blood Bank Management System!
