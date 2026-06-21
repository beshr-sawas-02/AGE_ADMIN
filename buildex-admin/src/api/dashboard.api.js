import api from './axios';

export const dashboardAPI = {
  getFull: () => api.get('/dashboard'),
  getStats: () => api.get('/dashboard/stats'),
  getAgentsPerformance: () => api.get('/dashboard/agents'),
  getRecentVisits: (limit = 20) => api.get(`/dashboard/recent-visits?limit=${limit}`),
  getCityAnalysis: () => api.get('/dashboard/cities'),
  getBusinessTypeAnalysis: () => api.get('/dashboard/business-types'),
  getDailyTrend: (days = 14) => api.get(`/dashboard/trend?days=${days}`),
};