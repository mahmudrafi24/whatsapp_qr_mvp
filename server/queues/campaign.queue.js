const Queue = require('bull');
const Campaign = require('../models/Campaign');
const Contact = require('../models/Contact');
const { sendCampaignMessage } = require('../services/whatsapp.service');

const campaignQueue = new Queue('campaign-sending', process.env.REDIS_URL, {
  defaultJobOptions: {
    attempts: 2,
    backoff: {
      type: 'exponential',
      delay: 30000,
    },
    removeOnComplete: 50,
    removeOnFail: 100,
  },
});

/**
 * Queue the campaign for sending to all subscribed contacts.
 * @param {string} campaignId - The Campaign document _id
 */
async function processCampaignSend(campaignId) {
  const job = await campaignQueue.add({ campaignId });
  return job;
}

campaignQueue.process(async (job) => {
  const { campaignId } = job.data;

  let campaign;
  try {
    campaign = await Campaign.findById(campaignId).populate('restaurant');

    if (!campaign) {
      console.error(`Campaign queue: Campaign ${campaignId} not found.`);
      return;
    }

    const restaurant = campaign.restaurant;
    if (!restaurant || !restaurant.whatsappConfig) {
      throw new Error('Restaurant or WhatsApp config missing.');
    }

    const { phoneNumberId, accessToken } = restaurant.whatsappConfig;

    const contacts = await Contact.find({
      restaurant: restaurant._id,
      isSubscribed: true,
    });

    let sentCount = 0;

    for (const contact of contacts) {
      try {
        await sendCampaignMessage(
          contact.phone,
          campaign.templateName,
          campaign.templateParams || [],
          phoneNumberId,
          accessToken
        );
        sentCount++;
      } catch (err) {
        console.error(
          `Campaign queue: Failed to send to ${contact.phone} —`,
          err.message
        );
      }
    }

    campaign.sentCount = sentCount;
    campaign.status = 'completed';
    campaign.completedAt = new Date();
    await campaign.save();

    console.log(
      `Campaign queue: Campaign ${campaignId} completed. Sent to ${sentCount}/${contacts.length} contacts.`
    );
  } catch (err) {
    console.error(`Campaign queue: Campaign ${campaignId} failed —`, err.message);

    if (campaign) {
      campaign.status = 'failed';
      await campaign.save();
    }

    throw err;
  }
});

campaignQueue.on('failed', (job, err) => {
  console.error(`Campaign queue: Job ${job.id} failed —`, err.message);
});

module.exports = {
  campaignQueue,
  processCampaignSend,
};
