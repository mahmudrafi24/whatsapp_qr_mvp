const Scan = require('../models/Scan');
const Contact = require('../models/Contact');

/**
 * GET /api/restaurants/:id/analytics
 * Return aggregated analytics for a restaurant.
 */
async function getAnalytics(req, res, next) {
  try {
    const restaurantId = req.params.id;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

    const [
      scansToday,
      scansThisWeek,
      scansAllTime,
      totalContacts,
      reviewsSent,
      reviewsClicked,
      recentScans,
    ] = await Promise.all([
      // Scans today
      Scan.countDocuments({
        restaurant: restaurantId,
        createdAt: { $gte: startOfToday },
      }),

      // Scans this week
      Scan.countDocuments({
        restaurant: restaurantId,
        createdAt: { $gte: startOfWeek },
      }),

      // Scans all time
      Scan.countDocuments({
        restaurant: restaurantId,
      }),

      // Total contacts
      Contact.countDocuments({
        restaurant: restaurantId,
      }),

      // Reviews sent
      Scan.countDocuments({
        restaurant: restaurantId,
        reviewSentAt: { $ne: null },
      }),

      // Reviews clicked
      Scan.countDocuments({
        restaurant: restaurantId,
        reviewClickedAt: { $ne: null },
      }),

      // Recent scans (last 10)
      Scan.find({ restaurant: restaurantId })
        .sort({ createdAt: -1 })
        .limit(10)
        .select('phone menuConsent marketingConsent menuSentAt reviewSentAt createdAt'),
    ]);

    res.json({
      totalScans: {
        today: scansToday,
        thisWeek: scansThisWeek,
        allTime: scansAllTime,
      },
      totalContacts,
      reviewsSent,
      reviewsClicked,
      recentScans,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAnalytics,
};
