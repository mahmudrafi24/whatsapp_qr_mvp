import api from './api';

export const submitConsent = async (phone, shortCode, menuConsent, marketingConsent) => {
  const response = await api.post('/consent', {
    phone,
    shortCode,
    menuConsent,
    marketingConsent,
  });
  return response.data;
};
