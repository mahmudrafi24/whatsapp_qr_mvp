const router = require('express').Router();
const { getAnalytics } = require('../controllers/analytics.controller');
const auth = require('../middleware/auth.middleware');
const ownership = require('../middleware/ownership.middleware');

router.get('/restaurants/:id/analytics', auth, ownership, getAnalytics);

module.exports = router;
