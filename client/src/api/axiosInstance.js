import axios from 'axios';
import useAuthStore from '../store/authStore';

const getBaseURL = () => {
  let url = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/';
  
  // Self-healing: Ensure it ends with /api/
  if (!url.endsWith('/api/')) {
    url = url.replace(/\/$/, '') + '/api/';
  }
  return url;
};

const api = axios.create({
  baseURL: getBaseURL(),
});

// Request interceptor to add the auth token header to requests
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (
  token &&
  !config.url.includes('auth/login') &&
  !config.url.includes('auth/register')
) {
  config.headers.Authorization = `Bearer ${token}`;
}
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle 401 Unauthorized globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token and redirect to login
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
