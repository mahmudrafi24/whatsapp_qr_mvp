import api from './api';

export const getAnalytics = async (restaurantId) => {
  const response = await api.get(`/analytics/${restaurantId}`);
  return response.data;
};
