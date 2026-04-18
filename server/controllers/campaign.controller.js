const Campaign = require('../models/Campaign');
const Contact = require('../models/Contact');
const { processCampaignSend } = require('../queues/campaign.queue');

/**
 * POST /api/restaurants/:id/campaigns
 * Create a new campaign for a restaurant.
 */
async function createCampaign(req, res, next) {
  try {
    const campaign = await Campaign.create({
      ...req.body,
      restaurant: req.params.id,
    });

    res.status(201).json({ campaign });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/campaigns/:id/send
 * Start sending a campaign.
 */
async function sendCampaign(req, res, next) {
  try {
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found.' });
    }

    if (campaign.status === 'completed') {
      return res.status(400).json({ message: 'Campaign has already been sent.' });
    }

    if (campaign.status === 'sending') {
      return res.status(400).json({ message: 'Campaign is already being sent.' });
    }

    // Count target contacts
    const targetCount = await Contact.countDocuments({
      restaurant: campaign.restaurant,
      isSubscribed: true,
    });

    campaign.status = 'sending';
    campaign.targetCount = targetCount;
    await campaign.save();

    // Queue the campaign for background processing
    await processCampaignSend(campaign._id);

    res.json({
      message: 'Campaign sending started.',
      campaign,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/restaurants/:id/campaigns
 * List campaigns for a restaurant.
 */
async function getCampaigns(req, res, next) {
  try {
    const campaigns = await Campaign.find({ restaurant: req.params.id })
      .sort({ createdAt: -1 });

    res.json({ campaigns });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createCampaign,
  sendCampaign,
  getCampaigns,
};
