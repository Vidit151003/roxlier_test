import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const login = (email, password) => api.post('/auth/login', { email, password });
export const signup = (data) => api.post('/auth/signup', data);

// Users (admin)
export const getUsers = (params) => api.get('/users', { params });
export const getUser = (id) => api.get(`/users/${id}`);
export const createUser = (data) => api.post('/users', data);
export const updatePassword = (data) => api.patch('/users/password', data);

// Stores
export const getStores = (params) => api.get('/stores', { params });
export const getStore = (id) => api.get(`/stores/${id}`);
export const createStore = (data) => api.post('/stores', data);

// Ratings
export const submitRating = (data) => api.post('/ratings', data);
export const updateRating = (id, rating) => api.patch(`/ratings/${id}`, { rating });
export const getStoreRatings = (storeId) => api.get(`/ratings/store/${storeId}`);

// Admin
export const getAdminStats = () => api.get('/admin/stats');

export default api;
