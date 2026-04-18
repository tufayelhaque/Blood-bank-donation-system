-- Red Life - Create/Update Admin Account
-- This script creates or updates the admin account with the correct password hash

-- First, delete any existing admin account with this email (optional - comment out if you want to keep existing)
DELETE FROM users WHERE email = 'admin@redlife.com';

-- Insert the admin account
-- Email: admin@redlife.com
-- Password: admin123
-- Password hash generated with bcryptjs (salt 10)
INSERT INTO users (
  name, 
  email, 
  password_hash, 
  phone, 
  role, 
  division, 
  district, 
  blood_group, 
  is_active,
  created_at,
  updated_at
) VALUES (
  'System Administrator',
  'admin@redlife.com',
  '$2a$10$y6lRAZhvS56iMYLfB4leduiaOXp9RuTnN/2Jbs.kDtz/2ylS7pObq',
  '01700000001',
  'admin',
  'Dhaka',
  'Dhaka',
  'O+',
  TRUE,
  NOW(),
  NOW()
);

-- Verify the account was created
SELECT id, name, email, role, is_active FROM users WHERE email = 'admin@redlife.com' LIMIT 1;

-- Also create a donor test account (optional)
INSERT INTO users (
  name, 
  email, 
  password_hash, 
  phone, 
  role, 
  division, 
  district, 
  blood_group, 
  is_active,
  created_at,
  updated_at
) VALUES (
  'Test Donor',
  'donor@redlife.com',
  '$2a$10$y6lRAZhvS56iMYLfB4leduiaOXp9RuTnN/2Jbs.kDtz/2ylS7pObq',
  '01800000002',
  'donor',
  'Dhaka',
  'Dhaka',
  'A+',
  TRUE,
  NOW(),
  NOW()
) ON DUPLICATE KEY UPDATE is_active = TRUE;

-- Also create a requester test account (optional)
INSERT INTO users (
  name, 
  email, 
  password_hash, 
  phone, 
  role, 
  division, 
  district, 
  blood_group, 
  is_active,
  created_at,
  updated_at
) VALUES (
  'Test Requester',
  'requester@redlife.com',
  '$2a$10$y6lRAZhvS56iMYLfB4leduiaOXp9RuTnN/2Jbs.kDtz/2ylS7pObq',
  '01900000003',
  'requester',
  'Dhaka',
  'Dhaka',
  'B+',
  TRUE,
  NOW(),
  NOW()
) ON DUPLICATE KEY UPDATE is_active = TRUE;

-- View all test accounts
SELECT id, name, email, role, is_active FROM users WHERE email IN ('admin@redlife.com', 'donor@redlife.com', 'requester@redlife.com');
