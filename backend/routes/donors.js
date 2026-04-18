const express = require('express');
const { body } = require('express-validator');
const donorController = require('../controllers/donorController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// get all donors
router.get('/', donorController.getAllDonors);

// get single donor
router.get('/:id', donorController.getDonorById);

// register as donor
router.post(
  '/',
  authMiddleware,
  [
    body('blood_group').notEmpty().withMessage('blood group required'),
    body('weight').isInt({ min: 50 }).withMessage('weight min 50 kg'),
    body('age').isInt({ min: 18 }).withMessage('age min 18'),
    body('nid_number').notEmpty().withMessage('nid required'),
    body('division').notEmpty().withMessage('division required'),
    body('district').notEmpty().withMessage('district required'),
  ],
  donorController.registerAsDonor
);

// update donor
router.put('/:id', authMiddleware, donorController.updateDonor);

// delete donor
router.delete('/:id', authMiddleware, donorController.deleteDonor);

module.exports = router;
