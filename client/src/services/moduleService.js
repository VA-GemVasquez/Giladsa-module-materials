import api from './api';

export const getModules = async () => {
  const response = await api.get('/modules');
  return response.data;
};

export const createModule = async (payload) => {
  const response = await api.post('/modules', payload);
  return response.data;
};

export const updateModule = async (id, payload) => {
  const response = await api.put(`/modules/${id}`, payload);
  return response.data;
};

export const deleteModule = async (id) => {
  const response = await api.delete(`/modules/${id}`);
  return response.data;
};
