const router = require('express').Router();
const {
  createRestaurant,
  getRestaurants,
  getRestaurant,
  updateRestaurant,
  configureWhatsApp,
} = require('../controllers/restaurant.controller');
const auth = require('../middleware/auth.middleware');
const ownership = require('../middleware/ownership.middleware');

router.post('/', auth, createRestaurant);
router.get('/', auth, getRestaurants);
router.get('/:id', auth, ownership, getRestaurant);
router.patch('/:id', auth, ownership, updateRestaurant);
router.patch('/:id/whatsapp', auth, ownership, configureWhatsApp);

module.exports = router;
