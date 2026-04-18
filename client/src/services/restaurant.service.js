import api from './api';

export const createRestaurant = async (data) => {
  const response = await api.post('/restaurants', data);
  return response.data;
};

export const getRestaurants = async () => {
  const response = await api.get('/restaurants');
  return response.data;
};

export const getRestaurant = async (id) => {
  const response = await api.get(`/restaurants/${id}`);
  return response.data;
};

export const updateRestaurant = async (id, data) => {
  const response = await api.put(`/restaurants/${id}`, data);
  return response.data;
};

export const configureWhatsApp = async (id, whatsappConfig) => {
  const response = await api.put(`/restaurants/${id}/whatsapp`, whatsappConfig);
  return response.data;
};
