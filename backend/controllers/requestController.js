const { pool } = require('../config/db');
const { validationResult } = require('express-validator');

const getAllRequests = async (req, res) => {
  try {
    const { status, urgency } = req.query;
    let query = 'SELECT * FROM blood_requests';
    const params = [];

    if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }

    if (urgency) {
      query += (status ? ' AND' : ' WHERE') + ' urgency = ?';
      params.push(urgency);
    }

    query += ' ORDER BY created_at DESC LIMIT 100';

    const conn = await pool.getConnection();
    try {
      const [requests] = await conn.query(query, params);
      res.json({
        success: true,
        count: requests.length,
        data: requests,
      });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'failed to fetch requests',
    });
  }
};

/**
 * Get single blood request
 * GET /api/requests/:id
 */
const getRequestById = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();

    try {
      const [requests] = await connection.query(
        'SELECT * FROM blood_requests WHERE id = ?',
        [id]
      );

      if (requests.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Request not found.',
        });
      }

      res.json({
        success: true,
        data: requests[0],
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get Request Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch request',
      error: error.message,
    });
  }
};

/**
 * Create a new blood request
 * POST /api/requests (Protected)
 */
const createRequest = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const requester_id = req.user.id;
    const {
      patient_name,
      blood_group,
      units_needed,
      hospital_name,
      hospital_division,
      hospital_district,
      urgency,
      needed_by_date,
      contact_phone,
      note,
    } = req.body;

    const connection = await pool.getConnection();

    try {
      const [result] = await connection.query(
        `INSERT INTO blood_requests 
         (requester_id, patient_name, blood_group, units_needed, hospital_name, hospital_division, hospital_district, urgency, needed_by_date, contact_phone, note)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          requester_id,
          patient_name,
          blood_group,
          units_needed,
          hospital_name,
          hospital_division,
          hospital_district,
          urgency || 'normal',
          needed_by_date,
          contact_phone,
          note || null,
        ]
      );

      res.status(201).json({
        success: true,
        message: 'Blood request created successfully',
        requestId: result.insertId,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Create Request Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create request',
      error: error.message,
    });
  }
};

/**
 * Update request status (admin only)
 * PUT /api/requests/:id/status (Admin Protected)
 */
const updateRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'fulfilled', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be pending, fulfilled, or cancelled.',
      });
    }

    const connection = await pool.getConnection();

    try {
      const [result] = await connection.query(
        'UPDATE blood_requests SET status = ? WHERE id = ?',
        [status, id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: 'Request not found.',
        });
      }

      res.json({
        success: true,
        message: 'Request status updated successfully',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update Request Status Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update request status',
      error: error.message,
    });
  }
};

/**
 * Get user's own requests
 * GET /api/requests/my (Protected)
 */
const getMyRequests = async (req, res) => {
  try {
    const requester_id = req.user.id;
    const connection = await pool.getConnection();

    try {
      const [requests] = await connection.query(
        'SELECT * FROM blood_requests WHERE requester_id = ? ORDER BY created_at DESC',
        [requester_id]
      );

      res.json({
        success: true,
        count: requests.length,
        data: requests,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get My Requests Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your requests',
      error: error.message,
    });
  }
};

/**
 * Delete a blood request
 * DELETE /api/requests/:id (Admin Protected)
 */
const deleteRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();

    try {
      const [result] = await connection.query(
        'DELETE FROM blood_requests WHERE id = ?',
        [id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: 'Request not found.',
        });
      }

      res.json({
        success: true,
        message: 'Request deleted successfully',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Delete Request Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete request',
      error: error.message,
    });
  }
};

module.exports = {
  getAllRequests,
  getRequestById,
  createRequest,
  updateRequestStatus,
  getMyRequests,
  deleteRequest,
};
