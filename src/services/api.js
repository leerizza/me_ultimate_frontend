import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      console.warn('No auth token found in localStorage');
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error('401 Unauthorized - clearing auth and redirecting to login');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (username, password) => 
    api.post('/auth/login', { username, password }),
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

// Sales API
export const salesAPI = {
  getAll: (params) => api.get('/sales/', { params }),
  getById: (id) => api.get(`/sales/${id}`),
  create: (data) => api.post('/sales/', data),
  update: (id, data) => api.put(`/sales/${id}`, data),
  delete: (id) => api.delete(`/sales/${id}`),
};

// Menu API
export const menuAPI = {
  getAll: (params) => api.get('/menus/', { params }),
  getById: (id) => api.get(`/menus/${id}`),
};

// Outlet API
export const outletAPI = {
  getAll: () => api.get('/outlets/'),
  getById: (id) => api.get(`/outlets/${id}`),
};

// Units API
export const unitsAPI = {
  getAll: () => api.get('/units/'),
};

export default api;

// Inventory API
export const inventoryAPI = {
  getAll: () => api.get('/ingredients/'),
  getById: (id) => api.get(`/ingredients/${id}`),
  create: (data) => api.post('/ingredients/', data),
  update: (id, data) => api.put(`/ingredients/${id}`, data),
  delete: (id) => api.delete(`/ingredients/${id}`)
};

// Units API
export const unitAPI = {
  getAll: () => api.get('/units/'),
  create: (data) => api.post('/units/', data)
};

// Users API
export const userAPI = {
  getAll: () => api.get('/users/'),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users/', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`)
};
