const QRCodeModel = require('../models/QRCode');
const { generateQRCode, generateShortCode } = require('../services/qr.service');

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

/**
 * POST /api/restaurants/:id/qr
 * Create a new QR code for a restaurant.
 */
async function createQRCode(req, res, next) {
  try {
    const restaurantId = req.params.id;
    const shortCode = generateShortCode();
    const targetUrl = `${CLIENT_URL}/c/${shortCode}`;
    const imageDataUrl = await generateQRCode(targetUrl);

    const qrCode = await QRCodeModel.create({
      restaurant: restaurantId,
      shortCode,
      targetUrl,
      label: req.body.label || '',
    });

    res.status(201).json({
      qrCode,
      image: imageDataUrl,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/restaurants/:id/qr
 * List all QR codes for a restaurant.
 */
async function getQRCodes(req, res, next) {
  try {
    const qrCodes = await QRCodeModel.find({
      restaurant: req.params.id,
      isActive: true,
    }).sort({ createdAt: -1 });

    res.json({ qrCodes });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/qr/:shortCode
 * Resolve a QR code by its short code (public endpoint).
 */
async function resolveQRCode(req, res, next) {
  try {
    const qrCode = await QRCodeModel.findOne({
      shortCode: req.params.shortCode,
      isActive: true,
    }).populate('restaurant', 'name logo');

    if (!qrCode) {
      return res.status(404).json({ message: 'QR code not found.' });
    }

    res.json({
      qrCode: {
        _id: qrCode._id,
        shortCode: qrCode.shortCode,
        restaurant: qrCode.restaurant,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/qr/:qrId
 * Soft-delete a QR code (set isActive to false).
 */
async function deleteQRCode(req, res, next) {
  try {
    const qrCode = await QRCodeModel.findByIdAndUpdate(
      req.params.qrId,
      { $set: { isActive: false } },
      { new: true }
    );

    if (!qrCode) {
      return res.status(404).json({ message: 'QR code not found.' });
    }

    res.json({ message: 'QR code deactivated.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createQRCode,
  getQRCodes,
  resolveQRCode,
  deleteQRCode,
};
