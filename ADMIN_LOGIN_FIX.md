## How to Fix Admin Login Issue

If admin login is not working, follow these steps:

### Option 1: Quick Fix (Recommended)
Run the SQL update script via phpMyAdmin:

1. **Open phpMyAdmin**: http://localhost/phpmyadmin
2. **Select database**: `red_life_db`
3. **Go to SQL tab**
4. **Copy and paste the contents of**: `database/update-admin-password.sql`
5. **Click Execute**

This will update all test account passwords with valid bcrypt hashes.

### Option 2: MySQL Command Line
```bash
# Navigate to database folder
cd c:\xampp\htdocs\red-life\database

# Run the update script
mysql -u root -p red_life_db < update-admin-password.sql
```

### Option 3: Re-import Full Database
```bash
# Navigate to database folder
cd c:\xampp\htdocs\red-life\database

# Drop and recreate database
mysql -u root -p < red_life_db.sql
```

---

## Test Credentials After Fix

Once the script is run, use these credentials:

**Admin Account:**
- Email: `admin@redlife.com`
- Password: `admin123`
- Expected: Redirect to Dashboard

**Donor Account:**
- Email: `rahim@email.com`
- Password: `rahim123`
- Expected: Redirect to Donor Portal

**Requester Account:**
- Email: `req1@email.com`
- Password: `req123`
- Expected: Redirect to Requester Portal

---

## Fixed Issues

✅ **Admin Login**: Updated database with valid bcrypt hashes
✅ **Requester Form**: Added missing fields (phone, division, district)
✅ **Form Field Names**: Fixed urgency_level → urgency, description → note
✅ **Blood Request Creation**: Now accepts all required fields from form

---

## What Was Changed

### Frontend (requester-portal.html)
- Added `hospitalDivision` field
- Added `hospitalDistrict` field  
- Added `contactPhone` field (required)
- Fixed form submission to use correct field names matching backend API

### Backend API Expected Fields
```javascript
{
  patient_name: string (required)
  blood_group: string (required)
  units_needed: number (required)
  hospital_name: string (required)
  hospital_division: string (optional)
  hospital_district: string (optional)
  urgency: string (required) - normal|urgent|critical
  needed_by_date: string (required) - YYYY-MM-DD
  contact_phone: string (required)
  note: string (optional)
}
```

All form fields now correctly map to backend requirements!
