-- ============================================================================
-- RED LIFE - Blood Bank Management System for Bangladesh
-- Database: red_life_db
-- ============================================================================

CREATE DATABASE IF NOT EXISTS red_life_db;
USE red_life_db;

-- Disable foreign key checks temporarily to avoid constraint issues
SET FOREIGN_KEY_CHECKS=0;

-- ============================================================================
-- TABLE: divisions
-- Purpose: Bangladesh administrative divisions
-- ============================================================================
CREATE TABLE IF NOT EXISTS divisions (
  division_name VARCHAR(50) PRIMARY KEY,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- TABLE: districts
-- Purpose: Districts within Bangladesh divisions
-- ============================================================================
CREATE TABLE IF NOT EXISTS districts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  district_name VARCHAR(50) NOT NULL,
  division_name VARCHAR(50) NOT NULL,
  FOREIGN KEY (division_name) REFERENCES divisions(division_name),
  UNIQUE KEY unique_district_division (district_name, division_name)
);

-- ============================================================================
-- TABLE: users
-- Purpose: Core user management for admin, donors, and requesters
-- ============================================================================
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  role ENUM('admin', 'donor', 'requester') NOT NULL,
  division VARCHAR(50) NOT NULL,
  district VARCHAR(50) NOT NULL,
  thana VARCHAR(50),
  blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (division) REFERENCES divisions(division_name),
  INDEX idx_role (role),
  INDEX idx_blood_group (blood_group),
  INDEX idx_division (division),
  INDEX idx_email (email)
);

-- ============================================================================
-- TABLE: donors
-- Purpose: Specific donor information and eligibility tracking
-- ============================================================================
CREATE TABLE IF NOT EXISTS donors (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT UNIQUE NOT NULL,
  blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
  last_donation_date DATE,
  total_donations INT DEFAULT 0,
  is_available BOOLEAN DEFAULT TRUE,
  weight INT NOT NULL COMMENT 'Weight in kg',
  age INT NOT NULL,
  medical_conditions VARCHAR(255),
  nid_number VARCHAR(20) UNIQUE NOT NULL,
  division VARCHAR(50) NOT NULL,
  district VARCHAR(50) NOT NULL,
  thana VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (division) REFERENCES divisions(division_name),
  INDEX idx_blood_group (blood_group),
  INDEX idx_available (is_available),
  INDEX idx_division (division)
);

-- ============================================================================
-- TABLE: blood_requests
-- Purpose: Track blood requests from hospitals and individuals
-- ============================================================================
CREATE TABLE IF NOT EXISTS blood_requests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  requester_id INT NOT NULL,
  patient_name VARCHAR(100) NOT NULL,
  blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
  units_needed INT NOT NULL,
  hospital_name VARCHAR(100) NOT NULL,
  hospital_division VARCHAR(50) NOT NULL,
  hospital_district VARCHAR(50) NOT NULL,
  urgency ENUM('normal', 'urgent', 'critical') DEFAULT 'normal',
  status ENUM('pending', 'fulfilled', 'cancelled') DEFAULT 'pending',
  needed_by_date DATE NOT NULL,
  contact_phone VARCHAR(20) NOT NULL,
  note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (hospital_division) REFERENCES divisions(division_name),
  INDEX idx_blood_group (blood_group),
  INDEX idx_status (status),
  INDEX idx_urgency (urgency),
  INDEX idx_needed_by_date (needed_by_date)
);

-- ============================================================================
-- TABLE: blood_stock
-- Purpose: Centralized blood inventory management
-- ============================================================================
CREATE TABLE IF NOT EXISTS blood_stock (
  id INT PRIMARY KEY AUTO_INCREMENT,
  blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') UNIQUE NOT NULL,
  units_available INT DEFAULT 0,
  expiry_date DATE,
  source ENUM('donation', 'purchase') DEFAULT 'donation',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_blood_group (blood_group)
);

-- ============================================================================
-- TABLE: donations
-- Purpose: Track individual blood donations
-- ============================================================================
CREATE TABLE IF NOT EXISTS donations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  donor_id INT NOT NULL,
  blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
  units_donated INT NOT NULL,
  donation_date DATE NOT NULL,
  blood_bank_name VARCHAR(100) NOT NULL,
  location_division VARCHAR(50) NOT NULL,
  location_district VARCHAR(50) NOT NULL,
  request_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (donor_id) REFERENCES donors(id) ON DELETE CASCADE,
  FOREIGN KEY (request_id) REFERENCES blood_requests(id) ON DELETE SET NULL,
  FOREIGN KEY (location_division) REFERENCES divisions(division_name),
  INDEX idx_donor_id (donor_id),
  INDEX idx_donation_date (donation_date),
  INDEX idx_blood_group (blood_group)
);

-- ============================================================================
-- TABLE: hospitals
-- Purpose: Registered hospitals and blood banks
-- ============================================================================
CREATE TABLE IF NOT EXISTS hospitals (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL UNIQUE,
  address VARCHAR(255) NOT NULL,
  division VARCHAR(50) NOT NULL,
  district VARCHAR(50) NOT NULL,
  thana VARCHAR(50),
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(100),
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (division) REFERENCES divisions(division_name),
  INDEX idx_division (division),
  INDEX idx_verified (is_verified)
);

-- ============================================================================
-- TABLE: notifications
-- Purpose: System notifications for users
-- ============================================================================
CREATE TABLE IF NOT EXISTS notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  message VARCHAR(255) NOT NULL,
  type ENUM('request', 'donation', 'alert', 'info') DEFAULT 'info',
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_is_read (is_read),
  INDEX idx_created_at (created_at)
);

-- ============================================================================
-- VIEWS
-- ============================================================================

-- View: available_donors_view
-- Purpose: Quick access to available donors with key information
CREATE VIEW available_donors_view AS
SELECT 
  d.id,
  u.name,
  d.blood_group,
  u.phone,
  u.division,
  u.district,
  d.last_donation_date,
  d.total_donations,
  d.is_available,
  DATEDIFF(CURDATE(), d.last_donation_date) as days_since_donation
FROM donors d
JOIN users u ON d.user_id = u.id
WHERE d.is_available = TRUE
  AND u.is_active = TRUE
  AND (d.last_donation_date IS NULL OR DATEDIFF(CURDATE(), d.last_donation_date) >= 56)
ORDER BY d.last_donation_date DESC;

-- View: blood_stock_summary_view
-- Purpose: Summary of blood stock status
CREATE VIEW blood_stock_summary_view AS
SELECT 
  blood_group,
  units_available,
  CASE 
    WHEN units_available > 10 THEN 'HIGH'
    WHEN units_available BETWEEN 5 AND 10 THEN 'MEDIUM'
    WHEN units_available > 0 THEN 'LOW'
    ELSE 'CRITICAL'
  END as stock_status,
  updated_at
FROM blood_stock
ORDER BY blood_group;

-- View: recent_requests_view
-- Purpose: Track recent blood requests
CREATE VIEW recent_requests_view AS
SELECT 
  br.id,
  br.patient_name,
  br.blood_group,
  br.units_needed,
  br.hospital_name,
  br.urgency,
  br.status,
  br.needed_by_date,
  DATEDIFF(br.needed_by_date, CURDATE()) as days_remaining,
  bs.units_available
FROM blood_requests br
LEFT JOIN blood_stock bs ON br.blood_group = bs.blood_group
WHERE br.status = 'pending'
ORDER BY br.urgency DESC, br.needed_by_date ASC;

-- ============================================================================
-- INSERT: Bangladesh Divisions
-- ============================================================================
INSERT INTO divisions (division_name) VALUES
('Dhaka'),
('Chittagong'),
('Rajshahi'),
('Khulna'),
('Barisal'),
('Sylhet'),
('Rangpur'),
('Mymensingh');

-- ============================================================================
-- INSERT: Districts (Sample for each division)
-- ============================================================================
INSERT INTO districts (district_name, division_name) VALUES
-- Dhaka Division
('Dhaka', 'Dhaka'),
('Gazipur', 'Dhaka'),
('Narayanganj', 'Dhaka'),
('Tangail', 'Dhaka'),
-- Chittagong Division
('Chittagong', 'Chittagong'),
('Cox\'s Bazar', 'Chittagong'),
('Sylhet', 'Sylhet'),
('Comilla', 'Chittagong'),
-- Rajshahi Division
('Rajshahi', 'Rajshahi'),
('Naogaon', 'Rajshahi'),
('Bogura', 'Rajshahi'),
-- Khulna Division
('Khulna', 'Khulna'),
('Jashore', 'Khulna'),
('Barisal', 'Barisal'),
-- Barisal Division
('Patuakhali', 'Barisal'),
('Pirojpur', 'Barisal'),
-- Rangpur Division
('Rangpur', 'Rangpur'),
('Dinajpur', 'Rangpur'),
-- Mymensingh Division
('Mymensingh', 'Mymensingh'),
('Jamalpur', 'Mymensingh');

-- ============================================================================
-- INSERT: Blood Stock (All 8 blood groups)
-- ============================================================================
INSERT INTO blood_stock (blood_group, units_available, source) VALUES
('A+', 45, 'donation'),
('A-', 12, 'donation'),
('B+', 68, 'donation'),
('B-', 8, 'donation'),
('AB+', 15, 'donation'),
('AB-', 5, 'donation'),
('O+', 120, 'donation'),
('O-', 35, 'donation');

-- ============================================================================
-- INSERT: Sample Users (Admin, Donors, Requesters)
-- ============================================================================
INSERT INTO users (name, email, password_hash, phone, role, division, district, blood_group) VALUES
('Admin User', 'admin@redlife.com', '$2a$10$U/ZajWJnrYbl2SENlzF8HOUGn1bwEDCMVpZSJEk56qs/0sHVPGiIK', '01700000001', 'admin', 'Dhaka', 'Dhaka', 'O+'),
('Mohammad Rahim', 'rahim@email.com', '$2a$10$CkPgokVdEz4Z/ivZOyC2.unexXmXJCBwsBmvCGx7xGH1N9hTr9vnO', '01711223344', 'donor', 'Dhaka', 'Dhaka', 'A+'),
('Fatema Begum', 'fatema@email.com', '$2a$10$pdrvaX7z4PnBPyt0f03Ksesfgk.Vc5jQL2uvh4ngaYKOFMBxjh68.', '01712334455', 'donor', 'Chittagong', 'Chittagong', 'B+'),
('Ahmed Hassan', 'ahmed@email.com', '$2a$10$h7NsUP3YluVjs2PpYbrfoOZmxVOkPHE.hAvtAPKb/YPusBWQVfrM2', '01713445566', 'donor', 'Rajshahi', 'Rajshahi', 'O+'),
('Sophia Khan', 'sophia@email.com', '$2a$10$tbLSM.2MIGb.LLU5oxuFsOyGsdfCg6bSiY/F/cTimxZtzrYocJ5F2', '01714556677', 'donor', 'Khulna', 'Khulna', 'AB+'),
('Jalal Ahmed', 'jalal@email.com', '$2a$10$7Q79WmeIE/T08Z5H59VtJ.36oldGdZWjwEPg7cNkUxV6P/UbKSLUq', '01715667788', 'donor', 'Barisal', 'Barisal', 'B-'),
('Requester One', 'req1@email.com', '$2a$10$yQoWhKUfx9osSGzPIiWUquInDH7ZKOeA/Jz1MqNlo0.xKXNin82b.', '01716778899', 'requester', 'Dhaka', 'Dhaka', 'A+'),
('Requester Two', 'req2@email.com', '$2a$10$7RU30YTi/ZJQ4uYcxJ/Nauf1SMmsoBgEjdKk8682vI2RmQsti5fqa', '01717889900', 'requester', 'Sylhet', 'Sylhet', 'O+');

-- ============================================================================
-- INSERT: Sample Donors Details
-- ============================================================================
INSERT INTO donors (user_id, blood_group, weight, age, medical_conditions, nid_number, division, district, last_donation_date, total_donations, is_available) VALUES
(2, 'A+', 65, 28, 'None', '1234567890123456', 'Dhaka', 'Dhaka', '2026-02-10', 8, TRUE),
(3, 'B+', 58, 32, 'None', '1234567890123457', 'Chittagong', 'Chittagong', '2026-01-15', 5, TRUE),
(4, 'O+', 72, 35, 'Diabetes (Controlled)', '1234567890123458', 'Rajshahi', 'Rajshahi', '2025-12-20', 12, TRUE),
(5, 'AB+', 62, 26, 'None', '1234567890123459', 'Khulna', 'Khulna', '2026-03-05', 3, TRUE),
(6, 'B-', 70, 40, 'None', '1234567890123460', 'Barisal', 'Barisal', '2025-11-30', 15, FALSE);

-- ============================================================================
-- INSERT: Sample Blood Requests
-- ============================================================================
INSERT INTO blood_requests (requester_id, patient_name, blood_group, units_needed, hospital_name, hospital_division, hospital_district, urgency, status, needed_by_date, contact_phone, note) VALUES
(7, 'Mr. Karim Ahmed', 'A+', 2, 'Dhaka Medical Center', 'Dhaka', 'Dhaka', 'urgent', 'pending', '2026-04-18', '01700001111', 'Post-operative blood required'),
(8, 'Mrs. Nadia Islam', 'O+', 4, 'Sylhet Medical Hospital', 'Sylhet', 'Sylhet', 'critical', 'pending', '2026-04-17', '01700002222', 'Emergency - major surgery'),
(7, 'Baby Aiyansh Biswas', 'O+', 1, 'DMCH', 'Dhaka', 'Dhaka', 'normal', 'fulfilled', '2026-05-01', '01700003333', 'Regular checkup blood'),
(8, 'Mr. Salim Hassan', 'B+', 3, 'Sylhet Medical Hospital', 'Sylhet', 'Sylhet', 'urgent', 'pending', '2026-04-20', '01700004444', 'Accident victim'),
(7, 'Ms. Lubna Akhter', 'AB+', 2, 'Dhaka Medical Center', 'Dhaka', 'Dhaka', 'normal', 'pending', '2026-04-25', '01700005555', 'Routine transfusion');

-- ============================================================================
-- INSERT: Sample Donations
-- ============================================================================
INSERT INTO donations (donor_id, blood_group, units_donated, donation_date, blood_bank_name, location_division, location_district, request_id) VALUES
(1, 'A+', 1, '2026-02-10', 'Red Crescent Blood Bank - Dhaka', 'Dhaka', 'Dhaka', NULL),
(2, 'B+', 1, '2026-01-15', 'Chittagong Blood Services', 'Chittagong', 'Chittagong', NULL),
(3, 'O+', 2, '2025-12-20', 'Rajshahi Central Blood Bank', 'Rajshahi', 'Rajshahi', 1),
(4, 'AB+', 1, '2026-03-05', 'Khulna Hospital Blood Bank', 'Khulna', 'Khulna', NULL),
(1, 'A+', 1, '2026-04-10', 'Red Crescent Blood Bank - Dhaka', 'Dhaka', 'Dhaka', 4);

-- ============================================================================
-- INSERT: Sample Hospitals
-- ============================================================================
INSERT INTO hospitals (name, address, division, district, phone, email, is_verified) VALUES
('Dhaka Medical Center', '123 Medical Road, Dhaka', 'Dhaka', 'Dhaka', '01600000001', 'info@dhakamedical.com', TRUE),
('DMCH - Dhaka Medical College Hospital', '456 Dhaka City, Dhaka', 'Dhaka', 'Dhaka', '01600000002', 'blood@dmch.gov.bd', TRUE),
('CMCH - Chittagong Medical College Hospital', '789 Chittagong Port, Chittagong', 'Chittagong', 'Chittagong', '01600000003', 'blood@cmch.gov.bd', TRUE),
('Rajshahi Medical Institute', '321 Rajshahi City, Rajshahi', 'Rajshahi', 'Rajshahi', '01600000004', 'blood@rmi.gov.bd', TRUE),
('Sylhet Medical Hospital', '654 Sylhet City, Sylhet', 'Sylhet', 'Sylhet', '01600000005', 'info@sylhetmedical.com', TRUE);

-- ============================================================================
-- INSERT: Sample Notifications
-- ============================================================================
INSERT INTO notifications (user_id, message, type, is_read) VALUES
(2, 'Your donation helped save 2 lives! Thank you!', 'donation', TRUE),
(3, 'New blood request in your area - contact to help!', 'request', FALSE),
(4, 'Critical blood request for O+ in Rajshahi', 'alert', FALSE),
(5, 'Your profile has been verified. Welcome to Red Life!', 'info', TRUE),
(6, 'You are eligible to donate again from 2026-05-26', 'info', TRUE);

-- ============================================================================
-- CREATE INDEXES for Performance
-- ============================================================================
CREATE INDEX idx_donation_donor_date ON donations(donor_id, donation_date);
CREATE INDEX idx_request_status_date ON blood_requests(status, created_at);
CREATE INDEX idx_user_email_role ON users(email, role);
CREATE INDEX idx_hospital_division ON hospitals(division, is_verified);

-- ============================================================================
-- End of Database Schema
-- ============================================================================

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS=1;
