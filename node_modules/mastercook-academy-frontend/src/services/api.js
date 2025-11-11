// API Service para Mastercook Academy
import axios from 'axios';

// Configuración base del cliente axios
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para añadir el token de autenticación
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar respuestas y errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado o inválido
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Servicios de Autenticación
export const authService = {
  login: async (email, password) => {
    return api.post('/v1/auth/login', { email, password });
  },

  register: async (userData) => {
    return api.post('/v1/auth/register', userData);
  },

  logout: async () => {
    return api.post('/v1/auth/logout');
  },

  verifyToken: async (token) => {
    const response = await api.get('/v1/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  forgotPassword: async (email) => {
    return api.post('/v1/auth/forgot-password', { email });
  },

  resetPassword: async (token, password) => {
    return api.post('/v1/auth/reset-password', { token, password });
  }
};

// Servicios de Talleres
export const workshopService = {
  getAll: async (params = {}) => {
    return api.get('/v1/workshops', { params });
  },

  getById: async (id) => {
    return api.get(`/v1/workshops/${id}`);
  },

  create: async (workshopData) => {
    return api.post('/v1/workshops', workshopData);
  },

  update: async (id, workshopData) => {
    return api.put(`/v1/workshops/${id}`, workshopData);
  },

  delete: async (id) => {
    return api.delete(`/v1/workshops/${id}`);
  },

  getCategories: async () => {
    return api.get('/v1/workshops/categories');
  }
};

// Servicios de Reservas
export const reservationService = {
  getMyReservations: async () => {
    return api.get('/v1/reservations/my');
  },

  create: async (reservationData) => {
    return api.post('/v1/reservations', reservationData);
  },

  getById: async (id) => {
    return api.get(`/v1/reservations/${id}`);
  },

  cancel: async (id, reason) => {
    return api.patch(`/v1/reservations/${id}/cancel`, { reason });
  },

  updateParticipants: async (id, participants) => {
    return api.patch(`/v1/reservations/${id}/participants`, { participants });
  },

  applyCoupon: async (id, couponCode) => {
    return api.patch(`/v1/reservations/${id}/coupon`, { couponCode });
  }
};

// Servicios de Pagos
export const paymentService = {
  processPayment: async (reservationId, paymentData) => {
    return api.post(`/v1/payments/${reservationId}/process`, paymentData);
  },

  getPaymentHistory: async () => {
    return api.get('/v1/payments/history');
  },

  getPaymentById: async (id) => {
    return api.get(`/v1/payments/${id}`);
  },

  refund: async (paymentId, reason) => {
    return api.post(`/v1/payments/${paymentId}/refund`, { reason });
  }
};

// Servicios de Usuario
export const userService = {
  getProfile: async () => {
    return api.get('/v1/users/profile');
  },

  updateProfile: async (userData) => {
    return api.put('/v1/users/profile', userData);
  },

  changePassword: async (currentPassword, newPassword) => {
    return api.patch('/v1/users/change-password', {
      currentPassword,
      newPassword
    });
  },

  uploadAvatar: async (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    
    return api.post('/v1/users/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }
};

// Cliente axios por defecto
export default api;