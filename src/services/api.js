import axios from 'axios';
import { store } from '../redux/store';
import { logout } from '../redux/authSlice';

const api = axios.create({
  // [S9] URL dynamique : Vercel (VITE_API_URL) en production, localhost en local
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

api.interceptors.request.use((config) => {
  const token = store.getState().auth.token || localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginCall = error.config?.url?.includes('/auth/login');
    // Une 401 sur le login = mauvais mot de passe, pas un token expire
    if (error.response?.status === 401 && !isLoginCall) {
      store.dispatch(logout());
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;