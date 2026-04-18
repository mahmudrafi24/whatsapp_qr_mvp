const Queue = require('bull');
const Scan = require('../models/Scan');
const { sendReviewRequest } = require('../services/whatsapp.service');

const reviewQueue = new Queue('review-reminders', process.env.REDIS_URL, {
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 60000,
    },
    removeOnComplete: 100,
    removeOnFail: 200,
  },
});

/**
 * Schedule a review reminder to be sent after a delay.
 * @param {string} scanId - The Scan document _id
 * @param {number} delayMinutes - Minutes to wait before sending (default 120)
 */
async function scheduleReviewReminder(scanId, delayMinutes = 120) {
  const job = await reviewQueue.add(
    { scanId },
    { delay: delayMinutes * 60 * 1000 }
  );
  return job;
}

reviewQueue.process(async (job) => {
  const { scanId } = job.data;

  const scan = await Scan.findById(scanId).populate('restaurant');

  if (!scan) {
    console.log(`Review queue: Scan ${scanId} not found, skipping.`);
    return;
  }

  if (scan.reviewSentAt) {
    console.log(`Review queue: Review already sent for scan ${scanId}, skipping.`);
    return;
  }

  const restaurant = scan.restaurant;
  if (!restaurant || !restaurant.whatsappConfig) {
    console.log(`Review queue: Restaurant or WhatsApp config missing for scan ${scanId}, skipping.`);
    return;
  }

  const { phoneNumberId, accessToken } = restaurant.whatsappConfig;
  const reviewLink = restaurant.reviewLink || restaurant.googleReviewLink || '';

  if (!reviewLink) {
    console.log(`Review queue: No review link configured for restaurant ${restaurant.name}, skipping.`);
    return;
  }

  await sendReviewRequest(
    scan.phone,
    restaurant.name,
    reviewLink,
    phoneNumberId,
    accessToken
  );

  scan.reviewSentAt = new Date();
  await scan.save();

  console.log(`Review queue: Review request sent for scan ${scanId} to ${scan.phone}`);
});

reviewQueue.on('failed', (job, err) => {
  console.error(`Review queue: Job ${job.id} failed —`, err.message);
});

module.exports = {
  reviewQueue,
  scheduleReviewReminder,
};
