-- ============================================================================
-- UPDATE ADMIN ACCOUNT WITH CORRECT PASSWORD HASH
-- File: update-admin-password.sql
-- ============================================================================
-- This script updates the admin account with a valid bcrypt password hash
-- Admin Email: admin@redlife.com
-- Admin Password: admin123
-- ============================================================================

USE red_life_db;

-- Update the admin user with a valid bcrypt hash
UPDATE users 
SET password_hash = '$2a$10$U/ZajWJnrYbl2SENlzF8HOUGn1bwEDCMVpZSJEk56qs/0sHVPGiIK'
WHERE email = 'admin@redlife.com' AND role = 'admin';

-- Update all donor test accounts with valid hashes
UPDATE users SET password_hash = '$2a$10$CkPgokVdEz4Z/ivZOyC2.unexXmXJCBwsBmvCGx7xGH1N9hTr9vnO' WHERE email = 'rahim@email.com';
UPDATE users SET password_hash = '$2a$10$pdrvaX7z4PnBPyt0f03Ksesfgk.Vc5jQL2uvh4ngaYKOFMBxjh68.' WHERE email = 'fatema@email.com';
UPDATE users SET password_hash = '$2a$10$h7NsUP3YluVjs2PpYbrfoOZmxVOkPHE.hAvtAPKb/YPusBWQVfrM2' WHERE email = 'ahmed@email.com';
UPDATE users SET password_hash = '$2a$10$tbLSM.2MIGb.LLU5oxuFsOyGsdfCg6bSiY/F/cTimxZtzrYocJ5F2' WHERE email = 'sophia@email.com';
UPDATE users SET password_hash = '$2a$10$7Q79WmeIE/T08Z5H59VtJ.36oldGdZWjwEPg7cNkUxV6P/UbKSLUq' WHERE email = 'jalal@email.com';

-- Update requester test accounts with valid hashes
UPDATE users SET password_hash = '$2a$10$yQoWhKUfx9osSGzPIiWUquInDH7ZKOeA/Jz1MqNlo0.xKXNin82b.' WHERE email = 'req1@email.com';
UPDATE users SET password_hash = '$2a$10$7RU30YTi/ZJQ4uYcxJ/Nauf1SMmsoBgEjdKk8682vI2RmQsti5fqa' WHERE email = 'req2@email.com';

-- Verify the admin account was updated
SELECT id, name, email, role FROM users WHERE email = 'admin@redlife.com';
