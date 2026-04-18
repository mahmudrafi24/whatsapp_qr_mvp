const { validationResult } = require('express-validator');
const QRCodeModel = require('../models/QRCode');
const Scan = require('../models/Scan');
const Menu = require('../models/Menu');
const Contact = require('../models/Contact');
const { sendMenuMessage } = require('../services/whatsapp.service');
const { scheduleReviewReminder } = require('../queues/review.queue');

/**
 * POST /api/consent
 * Main customer consent flow triggered after QR scan.
 */
async function submitConsent(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { phone, shortCode, menuConsent, marketingConsent } = req.body;

    // 1. Find QR code and get associated restaurant
    const qrCode = await QRCodeModel.findOne({
      shortCode,
      isActive: true,
    }).populate('restaurant');

    if (!qrCode) {
      return res.status(404).json({ message: 'Invalid QR code.' });
    }

    const restaurant = qrCode.restaurant;

    // 2. Check for duplicate scan (same phone + restaurant in last 30 minutes)
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    const duplicateScan = await Scan.findOne({
      phone,
      restaurant: restaurant._id,
      createdAt: { $gte: thirtyMinutesAgo },
    });

    if (duplicateScan) {
      return res.status(429).json({ message: 'You have already scanned recently. Please try again later.' });
    }

    // 3. Create Scan record
    const scan = await Scan.create({
      phone,
      restaurant: restaurant._id,
      qrCode: qrCode._id,
      menuConsent: !!menuConsent,
      marketingConsent: !!marketingConsent,
    });

    // 4. If menuConsent: find active menu and send via WhatsApp
    if (menuConsent && restaurant.whatsappConfig) {
      const activeMenu = await Menu.findOne({
        restaurant: restaurant._id,
        isActive: true,
      });

      if (activeMenu) {
        try {
          const { phoneNumberId, accessToken } = restaurant.whatsappConfig;
          await sendMenuMessage(
            phone,
            restaurant.name,
            activeMenu.fileUrl,
            phoneNumberId,
            accessToken
          );
          scan.menuSentAt = new Date();
          await scan.save();
        } catch (err) {
          console.error('Failed to send menu message:', err.message);
        }
      }
    }

    // 5. If marketingConsent: upsert Contact
    if (marketingConsent) {
      await Contact.findOneAndUpdate(
        { phone, restaurant: restaurant._id },
        {
          $inc: { visitCount: 1 },
          $set: {
            lastVisit: new Date(),
            isSubscribed: true,
          },
          $setOnInsert: {
            phone,
            restaurant: restaurant._id,
            firstVisit: new Date(),
          },
        },
        { upsert: true, new: true }
      );
    }

    // 6. Schedule review reminder
    try {
      await scheduleReviewReminder(scan._id);
    } catch (err) {
      console.error('Failed to schedule review reminder:', err.message);
    }

    // 7. Increment QR scanCount
    await QRCodeModel.findByIdAndUpdate(qrCode._id, {
      $inc: { scanCount: 1 },
    });

    res.status(201).json({
      message: 'Consent submitted successfully.',
      scan: {
        _id: scan._id,
        menuSent: !!scan.menuSentAt,
        marketingOptIn: !!marketingConsent,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  submitConsent,
};
