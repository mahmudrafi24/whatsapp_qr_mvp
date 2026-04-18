const mongoose = require('mongoose');

const scanSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  qrCode: { type: mongoose.Schema.Types.ObjectId, ref: 'QRCode', required: true },
  customerPhone: { type: String, required: true },
  menuConsent: { type: Boolean, default: false },
  marketingConsent: { type: Boolean, default: false },
  menuSentAt: { type: Date },
  reviewSentAt: { type: Date },
  reviewClicked: { type: Boolean, default: false },
  ipAddress: { type: String },
  userAgent: { type: String },
}, { timestamps: true });

scanSchema.index({ restaurant: 1, customerPhone: 1, createdAt: 1 });

module.exports = mongoose.model('Scan', scanSchema);
