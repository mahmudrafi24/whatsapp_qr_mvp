const router = require('express').Router();
const {
  createQRCode,
  getQRCodes,
  resolveQRCode,
  deleteQRCode,
} = require('../controllers/qr.controller');
const auth = require('../middleware/auth.middleware');
const ownership = require('../middleware/ownership.middleware');

router.post('/restaurants/:id/qr', auth, ownership, createQRCode);
router.get('/restaurants/:id/qr', auth, ownership, getQRCodes);

// Public endpoint
router.get('/qr/:shortCode', resolveQRCode);

router.delete('/qr/:qrId', auth, deleteQRCode);

module.exports = router;
