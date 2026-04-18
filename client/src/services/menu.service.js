import api from './api';

export const uploadMenu = async (restaurantId, formData) => {
  const response = await api.post(`/menus/${restaurantId}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getMenus = async (restaurantId) => {
  const response = await api.get(`/menus/${restaurantId}`);
  return response.data;
};

export const updateMenu = async (menuId, data) => {
  const response = await api.put(`/menus/${menuId}`, data);
  return response.data;
};

export const deleteMenu = async (menuId) => {
  const response = await api.delete(`/menus/${menuId}`);
  return response.data;
};
