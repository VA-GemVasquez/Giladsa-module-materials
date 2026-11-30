import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Extract a user-friendly error message and optional field errors from an Axios error.
 */
export const extractApiError = (error) => {
  if (error.response && error.response.data) {
    return {
      message: error.response.data.message || 'Unable to process your request.',
      errors: error.response.data.errors || {},
      status: error.response.status,
    };
  }
  if (error.request) {
    return {
      message: 'Cannot reach the GILADSA server. Please check your connection.',
      errors: {},
      status: 0,
    };
  }
  return {
    message: error.message || 'An unexpected error occurred.',
    errors: {},
    status: 0,
  };
};

export default api;
