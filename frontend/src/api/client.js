import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Antes de cada petición, si hay un token de admin guardado, lo mandamos automáticamente.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('beautycare_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
