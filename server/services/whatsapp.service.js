const axios = require('axios');

const GRAPH_API_BASE = 'https://graph.facebook.com/v21.0';

/**
 * Send a WhatsApp template message via Meta Cloud API.
 */
async function sendWhatsAppTemplate(to, templateName, components, phoneNumberId, accessToken) {
  const url = `${GRAPH_API_BASE}/${phoneNumberId}/messages`;

  const payload = {
    messaging_product: 'whatsapp',
    to,
    type: 'template',
    template: {
      name: templateName,
      language: { code: 'en' },
      components: components || [],
    },
  };

  const response = await axios.post(url, payload, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  return response.data;
}

/**
 * Send the menu_delivery template with customer greeting, restaurant name, and menu link.
 */
async function sendMenuMessage(phone, restaurantName, menuUrl, phoneNumberId, accessToken) {
  const components = [
    {
      type: 'body',
      parameters: [
        { type: 'text', text: restaurantName },
        { type: 'text', text: menuUrl },
      ],
    },
  ];

  return sendWhatsAppTemplate(phone, 'menu_delivery', components, phoneNumberId, accessToken);
}

/**
 * Send the review_request template with restaurant name and review link.
 */
async function sendReviewRequest(phone, restaurantName, reviewLink, phoneNumberId, accessToken) {
  const components = [
    {
      type: 'body',
      parameters: [
        { type: 'text', text: restaurantName },
        { type: 'text', text: reviewLink },
      ],
    },
  ];

  return sendWhatsAppTemplate(phone, 'review_request', components, phoneNumberId, accessToken);
}

/**
 * Send a promotional / campaign template message.
 */
async function sendCampaignMessage(phone, templateName, templateParams, phoneNumberId, accessToken) {
  const parameters = (templateParams || []).map((p) => ({ type: 'text', text: p }));

  const components = parameters.length
    ? [{ type: 'body', parameters }]
    : [];

  return sendWhatsAppTemplate(phone, templateName, components, phoneNumberId, accessToken);
}

module.exports = {
  sendWhatsAppTemplate,
  sendMenuMessage,
  sendReviewRequest,
  sendCampaignMessage,
};
