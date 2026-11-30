import api from './api';

export const getLessons = async (params = {}) => {
  const response = await api.get('/lessons', { params });
  return response.data;
};

export const getLessonById = async (id) => {
  const response = await api.get(`/lessons/${id}`);
  return response.data;
};

export const createLesson = async (payload) => {
  const response = await api.post('/lessons', payload);
  return response.data;
};

export const updateLesson = async (id, payload) => {
  const response = await api.put(`/lessons/${id}`, payload);
  return response.data;
};

export const deleteLesson = async (id) => {
  const response = await api.delete(`/lessons/${id}`);
  return response.data;
};
