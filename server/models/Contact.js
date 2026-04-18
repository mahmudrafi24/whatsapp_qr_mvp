const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  phone: { type: String, required: true },
  firstVisit: { type: Date, default: Date.now },
  lastVisit: { type: Date, default: Date.now },
  visitCount: { type: Number, default: 1 },
  tags: [{ type: String }],
  isSubscribed: { type: Boolean, default: true },
  unsubscribedAt: { type: Date },
}, { timestamps: true });

contactSchema.index({ restaurant: 1, phone: 1 }, { unique: true });

module.exports = mongoose.model('Contact', contactSchema);
