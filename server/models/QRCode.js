const mongoose = require('mongoose');

const qrCodeSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  label: { type: String },
  shortCode: { type: String, unique: true, required: true },
  scanCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('QRCode', qrCodeSchema);
