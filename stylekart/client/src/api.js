import axios from 'axios';

const api = axios.create({ baseURL: 'https://stylekart-backend-614p.onrender.com/api' });

api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem('sk_token');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (e) => {
    const url = e.config?.url || '';
    if (e.response?.status === 401 && localStorage.getItem('sk_token') && !url.startsWith('/auth/login')) {
      localStorage.removeItem('sk_token');
      localStorage.removeItem('sk_user');
      window.location.href = '/login';
    }
    return Promise.reject(e);
  }
);

export const errMsg = (e) => e.response?.data?.message || 'Something went wrong';
export default api;