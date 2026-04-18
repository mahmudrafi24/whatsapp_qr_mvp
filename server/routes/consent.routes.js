const router = require('express').Router();
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const { submitConsent } = require('../controllers/consent.controller');

const consentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: { message: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post(
  '/',
  consentLimiter,
  [
    body('phone')
      .trim()
      .notEmpty()
      .withMessage('Phone number is required.')
      .matches(/^\+?[1-9]\d{6,14}$/)
      .withMessage('Invalid phone number format.'),
    body('shortCode')
      .trim()
      .notEmpty()
      .withMessage('Short code is required.'),
    body('menuConsent')
      .isBoolean()
      .withMessage('Menu consent must be a boolean.'),
  ],
  submitConsent
);

module.exports = router;
