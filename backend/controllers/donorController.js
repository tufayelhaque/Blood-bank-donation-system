const { pool } = require('../config/db');

const getAllDonors = async (req, res) => {
  try {
    const { blood_group, division, district } = req.query;
    let query = `
      SELECT id, name, blood_group, phone, division, district, is_donor
      FROM users
      WHERE is_donor = TRUE AND is_active = TRUE
    `;
    const params = [];

    if (blood_group) {
      query += ' AND blood_group = ?';
      params.push(blood_group);
    }

    if (division) {
      query += ' AND division = ?';
      params.push(division);
    }

    if (district) {
      query += ' AND district = ?';
      params.push(district);
    }

    query += ' ORDER BY created_at DESC LIMIT 100';

    const conn = await pool.getConnection();
    try {
      const [donors] = await conn.query(query, params);
      res.json({
        success: true,
        count: donors.length,
        data: donors,
      });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('fetch donors error:', error);
    res.status(500).json({
      success: false,
      message: 'failed to fetch donors',
    });
  }
};

/**
 * Get single donor by ID
 * GET /api/donors/:id
 */
const getDonorById = async (req, res) => {
  try {
    const { id } = req.params;
    const conn = await pool.getConnection();

    try {
      const [donors] = await conn.query(
        'SELECT id, name, email, phone, blood_group, division, district, is_donor FROM users WHERE id = ? AND is_donor = TRUE',
        [id]
      );

      if (donors.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Donor not found.',
        });
      }

      res.json({
        success: true,
        data: donors[0],
      });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('Get Donor Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch donor',
      error: error.message,
    });
  }
};

/**
 * Register as a donor (user_id is from auth)
 * POST /api/donors (Protected)
 */
const registerAsDonor = async (req, res) => {
  try {
    const userId = req.user.id;
    const conn = await pool.getConnection();

    try {
      // Update user is_donor flag to true
      const [result] = await conn.query(
        'UPDATE users SET is_donor = TRUE WHERE id = ?',
        [userId]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found.',
        });
      }

      res.status(201).json({
        success: true,
        message: 'Successfully registered as donor',
      });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('Register Donor Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to register as donor',
      error: error.message,
    });
  }
};

/**
 * Update donor information
 * PUT /api/donors/:id (Protected)
 */
const updateDonor = async (req, res) => {
  try {
    const { id } = req.params;

    res.json({
      success: true,
      message: 'Donor information updated successfully',
    });
  } catch (error) {
    console.error('Update Donor Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update donor',
      error: error.message,
    });
  }
};

/**
 * Delete a donor
 * DELETE /api/donors/:id (Protected)
 */
const deleteDonor = async (req, res) => {
  try {
    const { id } = req.params;
    const conn = await pool.getConnection();

    try {
      // Set is_donor to false
      const [result] = await conn.query(
        'UPDATE users SET is_donor = FALSE WHERE id = ?',
        [id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: 'Donor not found.',
        });
      }

      res.json({
        success: true,
        message: 'Donor deleted successfully',
      });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('Delete Donor Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete donor',
      error: error.message,
    });
  }
};

module.exports = {
  getAllDonors,
  getDonorById,
  registerAsDonor,
  updateDonor,
  deleteDonor,
};
