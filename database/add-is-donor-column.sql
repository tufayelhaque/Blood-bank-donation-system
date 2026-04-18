-- ============================================================================
-- Migration Script: Add is_donor column for unified user system
-- ============================================================================

USE red_life_db;

-- Add is_donor column to users table if it doesn't exist
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS is_donor BOOLEAN DEFAULT FALSE AFTER role;

-- Update existing donor users to have is_donor = TRUE
UPDATE users 
SET is_donor = TRUE 
WHERE role = 'donor';

-- Update role ENUM to include 'user'
-- Note: This will fail if there's an issue with the ENUM change
-- If you encounter issues, use the comment below to recreate the column
ALTER TABLE users 
MODIFY COLUMN role ENUM('admin', 'donor', 'requester', 'user') NOT NULL DEFAULT 'user';

-- Create index on is_donor for faster queries
ALTER TABLE users 
ADD INDEX IF NOT EXISTS idx_is_donor (is_donor);

-- Display confirmation
SELECT 'Migration completed successfully' as status;
SELECT COUNT(*) as donor_count FROM users WHERE is_donor = TRUE;
