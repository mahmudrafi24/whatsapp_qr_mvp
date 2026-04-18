const router = require('express').Router();
const {
  createCampaign,
  sendCampaign,
  getCampaigns,
} = require('../controllers/campaign.controller');
const auth = require('../middleware/auth.middleware');
const ownership = require('../middleware/ownership.middleware');

router.post('/restaurants/:id/campaigns', auth, ownership, createCampaign);
router.post('/campaigns/:id/send', auth, sendCampaign);
router.get('/restaurants/:id/campaigns', auth, ownership, getCampaigns);

module.exports = router;
