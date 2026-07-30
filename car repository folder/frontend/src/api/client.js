import axios from 'axios';

// Single Axios instance used by the whole app. Base URL comes from an env
// var so the same build can point at different backends (local, staging).
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Attach the JWT (if we have one) to every outgoing request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dealership_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the backend ever tells us the token is no longer valid, clean up
// local storage and bounce the user back to login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('dealership_token');
      localStorage.removeItem('dealership_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ---- Auth ----
export const registerUser = (payload) => api.post('/auth/register', payload);
export const loginUser = (payload) => api.post('/auth/login', payload);

// ---- Vehicles ----
export const fetchVehicles = () => api.get('/vehicles');
export const searchVehicles = (params) => api.get('/vehicles/search', { params });
export const createVehicle = (payload) => api.post('/vehicles', payload);
export const updateVehicle = (id, payload) => api.put(`/vehicles/${id}`, payload);
export const deleteVehicle = (id) => api.delete(`/vehicles/${id}`);

// ---- Inventory actions ----
export const purchaseVehicle = (id) => api.post(`/vehicles/${id}/purchase`);
export const restockVehicle = (id, quantity) =>
  api.post(`/vehicles/${id}/restock`, { quantity });
