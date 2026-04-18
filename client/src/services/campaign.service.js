import api from './api';

export const createCampaign = async (restaurantId, data) => {
  const response = await api.post(`/campaigns/${restaurantId}`, data);
  return response.data;
};

export const sendCampaign = async (campaignId) => {
  const response = await api.post(`/campaigns/${campaignId}/send`);
  return response.data;
};

export const getCampaigns = async (restaurantId) => {
  const response = await api.get(`/campaigns/${restaurantId}`);
  return response.data;
};
