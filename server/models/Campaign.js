const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  name: { type: String, required: true },
  templateName: { type: String, required: true },
  templateParams: [{ type: String }],
  targetContacts: { type: Number, default: 0 },
  sentCount: { type: Number, default: 0 },
  deliveredCount: { type: Number, default: 0 },
  readCount: { type: Number, default: 0 },
  status: { type: String, enum: ['draft', 'scheduled', 'sending', 'completed', 'failed'], default: 'draft' },
  scheduledAt: { type: Date },
  completedAt: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Campaign', campaignSchema);
