import api from './api';

export const createQRCode = async (restaurantId, data) => {
  const response = await api.post(`/qr/${restaurantId}`, data);
  return response.data;
};

export const getQRCodes = async (restaurantId) => {
  const response = await api.get(`/qr/${restaurantId}`);
  return response.data;
};

export const resolveQRCode = async (shortCode) => {
  const response = await api.get(`/qr/resolve/${shortCode}`);
  return response.data;
};

export const deleteQRCode = async (qrId) => {
  const response = await api.delete(`/qr/${qrId}`);
  return response.data;
};
