const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  address: { type: String },
  phone: { type: String },
  logo: { type: String },
  reviewLink: { type: String },
  reviewDelay: { type: Number, default: 120 },
  whatsappConfig: {
    phoneNumberId: String,
    accessToken: String,
    businessAccountId: String,
  },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Restaurant', restaurantSchema);
