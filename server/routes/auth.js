const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe } = require('../controllers/auth');
const { protect } = require('../middleware/auth');

const router = express.Router();

const validateRequest = require('../middleware/validate'); // We will create this

router.post(
  '/register',
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please include a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be 6 or more characters'),
    validateRequest
  ],
  register
);

router.post(
  '/login',
  [
    body('identifier').exists().withMessage('Please include an email or username'),
    body('password').exists().withMessage('Password is required'),
    validateRequest
  ],
  login
);

router.get('/me', protect, getMe);

module.exports = router;
