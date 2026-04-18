const express = require('express');
const { pool } = require('../config/db');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// get all hospitals
router.get('/', async (req, res) => {
  try {
    const { division } = req.query;
    let query = 'SELECT * FROM hospitals WHERE is_verified = TRUE';
    const params = [];

    if (division) {
      query += ' AND division = ?';
      params.push(division);
    }

    query += ' ORDER BY name';

    const conn = await pool.getConnection();
    try {
      const [hospitals] = await conn.query(query, params);
      res.json({
        success: true,
        count: hospitals.length,
        data: hospitals,
      });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('get hospitals error:', error);
    res.status(500).json({
      success: false,
      message: 'failed to fetch hospitals',
    });
  }
});

// get single hospital
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const conn = await pool.getConnection();

    try {
      const [hospitals] = await conn.query(
        'SELECT * FROM hospitals WHERE id = ?',
        [id]
      );

      if (hospitals.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'hospital not found',
        });
      }

      res.json({
        success: true,
        data: hospitals[0],
      });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('hospital error:', error);
    res.status(500).json({
      success: false,
      message: 'failed to fetch',
    });
  }
});

// create hospital
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, address, division, district, thana, phone, email } = req.body;

    if (!name || !address || !division || !phone) {
      return res.status(400).json({
        success: false,
        message: 'missing fields',
      });
    }

    const conn = await pool.getConnection();

    try {
      const [result] = await conn.query(
        `INSERT INTO hospitals (name, address, division, district, thana, phone, email, is_verified)
         VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)`,
        [name, address, division, district, thana || null, phone, email || null]
      );

      res.status(201).json({
        success: true,
        message: 'Hospital created successfully',
        hospitalId: result.insertId,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Create Hospital Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create hospital',
      error: error.message,
    });
  }
});

/**
 * PUT /api/hospitals/:id
 * Update hospital (Admin Protected)
 */
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, division, district, phone, email } = req.body;

    const connection = await pool.getConnection();
    try {
      const updates = [];
      const params = [];

      if (name) {
        updates.push('name = ?');
        params.push(name);
      }
      if (division) {
        updates.push('division = ?');
        params.push(division);
      }
      if (district) {
        updates.push('district = ?');
        params.push(district);
      }
      if (phone) {
        updates.push('phone = ?');
        params.push(phone);
      }
      if (email) {
        updates.push('email = ?');
        params.push(email);
      }

      if (updates.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No fields to update.',
        });
      }

      params.push(id);
      const query = `UPDATE hospitals SET ${updates.join(', ')} WHERE id = ?`;

      const [result] = await connection.query(query, params);

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: 'Hospital not found.',
        });
      }

      res.json({
        success: true,
        message: 'Hospital updated successfully',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update Hospital Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update hospital',
      error: error.message,
    });
  }
});

/**
 * DELETE /api/hospitals/:id
 * Delete hospital (Admin Protected)
 */
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();

    try {
      const [result] = await connection.query(
        'DELETE FROM hospitals WHERE id = ?',
        [id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: 'Hospital not found.',
        });
      }

      res.json({
        success: true,
        message: 'Hospital deleted successfully',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Delete Hospital Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete hospital',
      error: error.message,
    });
  }
});

module.exports = router;
