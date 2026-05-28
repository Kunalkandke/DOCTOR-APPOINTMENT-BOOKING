import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});

// Auto-attach token
api.interceptors.request.use(config => {
  const user = JSON.parse(localStorage.getItem('medibook_user') || '{}');
  if (user?.token) config.headers.Authorization = `Bearer ${user.token}`;
  return config;
});

// Handle 401
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('medibook_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
