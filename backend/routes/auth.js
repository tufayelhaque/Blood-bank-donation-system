const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// register user
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('name required'),
    body('email').isEmail().withMessage('valid email required'),
    body('phone').notEmpty().withMessage('phone required'),
    body('password').isLength({ min: 6 }).withMessage('password min 6 chars'),
    body('division').notEmpty().withMessage('division required'),
    body('district').notEmpty().withMessage('district required'),
    body('blood_group').notEmpty().withMessage('blood group required'),
  ],
  authController.register
);

// login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('valid email required'),
    body('password').notEmpty().withMessage('password required'),
  ],
  authController.login
);

// get profile
router.get('/profile', authMiddleware, authController.getProfile);

// update profile
router.put(
  '/profile',
  authMiddleware,
  [
    body('name').optional().trim().notEmpty().withMessage('name cannot be empty'),
    body('phone').optional().notEmpty().withMessage('phone cannot be empty'),
    body('division').optional().notEmpty().withMessage('division cannot be empty'),
    body('district').optional().notEmpty().withMessage('district cannot be empty'),
    body('blood_group').optional().notEmpty().withMessage('blood group cannot be empty'),
  ],
  authController.updateProfile
);

// toggle donor status
router.put('/toggle-donor', authMiddleware, authController.toggleDonor);

module.exports = router;
