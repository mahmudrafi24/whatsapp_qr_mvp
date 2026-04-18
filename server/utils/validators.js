const { body } = require('express-validator');

const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required.')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long.'),
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required.'),
];

const consentValidation = [
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required.')
    .matches(/^\+[1-9]\d{6,14}$/)
    .withMessage('Phone must be in international format (e.g., +1234567890).'),
  body('shortCode')
    .trim()
    .notEmpty()
    .withMessage('Short code is required.'),
  body('menuConsent')
    .notEmpty()
    .withMessage('Menu consent is required.')
    .isBoolean()
    .withMessage('Menu consent must be a boolean value.'),
  body('marketingConsent')
    .optional()
    .isBoolean()
    .withMessage('Marketing consent must be a boolean value.'),
];

module.exports = {
  registerValidation,
  loginValidation,
  consentValidation,
};
