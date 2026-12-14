const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');

// Register validation rules
const registerValidation = [
  body('name').trim().notEmpty().withMessage('Full name is required.'),
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email address.'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long.'),
  body('role')
    .optional()
    .isIn(['student', 'company'])
    .withMessage('Role must be either student or company.'),
];

// Login validation rules (supports username or email)
const loginValidation = [
  body('password').notEmpty().withMessage('Password is required.'),
];

router.post('/register', authLimiter, registerValidation, authController.register);
router.post('/login', authLimiter, loginValidation, authController.login);
router.post(
  '/send-otp',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email address.'),
    body('role').optional().isIn(['student', 'teacher']).withMessage('Role must be student or teacher.'),
  ],
  authController.sendOtp
);
router.post(
  '/verify-otp',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email address.'),
    body('otp').isLength({ min: 6, max: 6 }).withMessage('Please enter the 6-digit OTP.'),
    body('role').optional().isIn(['student', 'teacher']).withMessage('Role must be student or teacher.'),
  ],
  authController.verifyOtp
);
router.post(
  '/send-signup-otp',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email address.'),
    body('username')
      .trim()
      .isLength({ min: 3, max: 30 })
      .withMessage('Username must be 3-30 characters.'),
    body('role').optional().isIn(['student', 'teacher']).withMessage('Role must be student or teacher.'),
  ],
  authController.sendSignupOtp
);
router.post(
  '/verify-signup-otp',
  authLimiter,
  [
    body('name').trim().notEmpty().withMessage('Full name is required.'),
    body('username')
      .trim()
      .isLength({ min: 3, max: 30 })
      .withMessage('Username must be 3-30 characters.'),
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email address.'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long.'),
    body('otp').isLength({ min: 6, max: 6 }).withMessage('Please enter the 6-digit OTP.'),
    body('role').optional().isIn(['student', 'teacher']).withMessage('Role must be student or teacher.'),
  ],
  authController.verifySignupOtp
);
router.post(
  '/forgot-password/send-otp',
  authLimiter,
  [body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email address.')],
  authController.forgotPasswordSendOtp
);
router.post(
  '/forgot-password/reset',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email address.'),
    body('otp').isLength({ min: 6, max: 6 }).withMessage('Please enter the 6-digit OTP.'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters long.'),
  ],
  authController.forgotPasswordReset
);
router.post(
  '/superadmin-login',
  authLimiter,
  [
    body('username').trim().notEmpty().withMessage('Superadmin username is required.'),
    body('password').notEmpty().withMessage('Superadmin password is required.'),
  ],
  authController.superadminLogin
);
router.get('/me', authenticate, authController.me);

module.exports = router;

