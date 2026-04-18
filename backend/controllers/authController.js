const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { body, validationResult } = require('express-validator');

const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, phone, password, division, district, blood_group, nid_number } = req.body;
    const conn = await pool.getConnection();

    try {
      // check if email already exists
      const [existing] = await conn.query('SELECT id FROM users WHERE email = ?', [email]);
      if (existing.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Email already registered',
        });
      }

      // hash password and create user
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(password, salt);

      const [result] = await conn.query(
        `INSERT INTO users (name, email, password_hash, phone, role, division, district, blood_group, is_donor) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [name, email, hash, phone, 'user', division, district, blood_group, false]
      );

      const userId = result.insertId;

      const token = jwt.sign(
        { id: userId, email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      res.status(201).json({
        success: true,
        message: 'registered successfully',
        token,
        user: { id: userId, name, email, is_donor: false },
      });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('register failed:', error);
    res.status(500).json({
      success: false,
      message: 'registration failed',
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'email and password required',
      });
    }

    const conn = await pool.getConnection();

    try {
      const [users] = await conn.query(
        'SELECT id, name, email, password_hash, role, is_donor FROM users WHERE email = ? AND is_active = TRUE',
        [email]
      );

      if (users.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'invalid email or password',
        });
      }

      const user = users[0];
      const valid = await bcrypt.compare(password, user.password_hash);
      
      if (!valid) {
        return res.status(401).json({
          success: false,
          message: 'invalid email or password',
        });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      res.json({
        success: true,
        message: 'logged in',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          is_donor: user.is_donor,
        },
      });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('login error:', error);
    res.status(500).json({
      success: false,
      message: 'login failed',
    });
  }
};

const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const conn = await pool.getConnection();

    try {
      const [users] = await conn.query(
        'SELECT id, name, email, phone, division, district, blood_group, is_donor FROM users WHERE id = ?',
        [userId]
      );

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found.',
        });
      }

      res.json({
        success: true,
        user: users[0],
      });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('Get Profile Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
      error: error.message,
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const userId = req.user.id;
    const { name, phone, division, district, blood_group } = req.body;

    const conn = await pool.getConnection();

    try {
      const updates = [];
      const params = [];

      if (name) {
        updates.push('name = ?');
        params.push(name);
      }

      if (phone) {
        updates.push('phone = ?');
        params.push(phone);
      }

      if (division) {
        updates.push('division = ?');
        params.push(division);
      }

      if (district) {
        updates.push('district = ?');
        params.push(district);
      }

      if (blood_group) {
        updates.push('blood_group = ?');
        params.push(blood_group);
      }

      if (updates.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No fields to update.',
        });
      }

      params.push(userId);
      const query = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;

      const [result] = await conn.query(query, params);

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found.',
        });
      }

      res.json({
        success: true,
        message: 'Profile updated successfully',
      });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('Update Profile Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message,
    });
  }
};

const toggleDonor = async (req, res) => {
  try {
    const userId = req.user.id;
    const { is_donor } = req.body;

    if (typeof is_donor !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'is_donor must be a boolean',
      });
    }

    const conn = await pool.getConnection();

    try {
      const [result] = await conn.query(
        'UPDATE users SET is_donor = ? WHERE id = ?',
        [is_donor, userId]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found.',
        });
      }

      res.json({
        success: true,
        message: 'Donor status updated',
        is_donor,
      });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('Toggle Donor Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update donor status',
      error: error.message,
    });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  toggleDonor,
};
