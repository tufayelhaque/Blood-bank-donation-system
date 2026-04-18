const express = require('express');
const { body } = require('express-validator');
const stockController = require('../controllers/stockController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// get all stock
router.get('/', stockController.getAllStock);

// get stock by blood group
router.get('/:blood_group', stockController.getStockByBloodGroup);

// update stock
router.put(
  '/update',
  authMiddleware,
  adminMiddleware,
  [
    body('blood_group').notEmpty().withMessage('blood group required'),
    body('units_available').isInt({ min: 0 }).withMessage('units must be positive'),
  ],
  stockController.updateStock
);

module.exports = router;
