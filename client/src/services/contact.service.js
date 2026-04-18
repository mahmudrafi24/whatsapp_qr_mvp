import api from './api';

export const getContacts = async (restaurantId, page = 1, limit = 20) => {
  const response = await api.get(`/contacts/${restaurantId}`, {
    params: { page, limit },
  });
  return response.data;
};

export const exportContacts = async (restaurantId) => {
  const response = await api.get(`/contacts/${restaurantId}/export`, {
    responseType: 'blob',
  });
  return response.data;
};

export const unsubscribeContact = async (contactId) => {
  const response = await api.put(`/contacts/${contactId}/unsubscribe`);
  return response.data;
};
