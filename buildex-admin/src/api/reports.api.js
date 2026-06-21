import api from './axios';

export const reportsAPI = {
  getAll: () => api.get('/reports/admin/all'),
  getById: (id) => api.get(`/reports/${id}`),
};