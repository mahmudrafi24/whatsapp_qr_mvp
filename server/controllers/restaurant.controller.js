const Restaurant = require('../models/Restaurant');
const User = require('../models/User');

/**
 * POST /api/restaurants
 * Create a new restaurant.
 */
async function createRestaurant(req, res, next) {
  try {
    const restaurant = await Restaurant.create({
      ...req.body,
      owner: req.user._id,
    });

    await User.findByIdAndUpdate(req.user._id, {
      $push: { restaurants: restaurant._id },
    });

    res.status(201).json({ restaurant });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/restaurants
 * List all restaurants owned by the authenticated user.
 */
async function getRestaurants(req, res, next) {
  try {
    const restaurants = await Restaurant.find({ owner: req.user._id });
    res.json({ restaurants });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/restaurants/:id
 * Return a single restaurant (already attached by ownership middleware).
 */
async function getRestaurant(req, res, next) {
  try {
    res.json({ restaurant: req.restaurant });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/restaurants/:id
 * Update restaurant fields.
 */
async function updateRestaurant(req, res, next) {
  try {
    const allowedFields = ['name', 'slug', 'logo', 'address', 'phone', 'reviewLink', 'googleReviewLink'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.json({ restaurant });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/restaurants/:id/whatsapp
 * Configure WhatsApp integration for the restaurant.
 */
async function configureWhatsApp(req, res, next) {
  try {
    const { phoneNumberId, accessToken, businessAccountId } = req.body;

    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          'whatsappConfig.phoneNumberId': phoneNumberId,
          'whatsappConfig.accessToken': accessToken,
          'whatsappConfig.businessAccountId': businessAccountId,
        },
      },
      { new: true, runValidators: true }
    );

    res.json({ restaurant });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createRestaurant,
  getRestaurants,
  getRestaurant,
  updateRestaurant,
  configureWhatsApp,
};
