const express = require('express');
const { body } = require('express-validator');
const requestController = require('../controllers/requestController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// get all requests
router.get('/', requestController.getAllRequests);

// get user's requests
router.get('/my', authMiddleware, requestController.getMyRequests);

// get single request
router.get('/:id', requestController.getRequestById);

// create blood request
router.post(
  '/',
  authMiddleware,
  [
    body('patient_name').notEmpty().withMessage('patient name required'),
    body('blood_group').notEmpty().withMessage('blood group required'),
    body('units_needed').isInt({ min: 1 }).withMessage('units must be at least 1'),
    body('hospital_name').notEmpty().withMessage('hospital name required'),
    body('hospital_division').notEmpty().withMessage('division required'),
    body('hospital_district').notEmpty().withMessage('district required'),
    body('contact_phone').notEmpty().withMessage('phone required'),
    body('needed_by_date').notEmpty().withMessage('date required'),
    body('urgency').isIn(['normal', 'urgent', 'critical']).withMessage('invalid urgency'),
  ],
  requestController.createRequest
);

// update request status
router.put(
  '/:id/status',
  authMiddleware,
  adminMiddleware,
  [body('status').isIn(['pending', 'fulfilled', 'cancelled']).withMessage('invalid status')],
  requestController.updateRequestStatus
);

// delete request
router.delete('/:id', authMiddleware, adminMiddleware, requestController.deleteRequest);

module.exports = router;
