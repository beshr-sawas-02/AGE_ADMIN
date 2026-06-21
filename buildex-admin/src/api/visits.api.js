import api from './axios';

export const visitsAPI = {
  getAll: (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return api.get(`/visits/all${params ? `?${params}` : ''}`);
  },
  getById: (id) => api.get(`/visits/${id}`),
  exportAll: (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return api.get(`/visits/all/export${params ? `?${params}` : ''}`, {
      responseType: 'blob',
    });
  },
  // ✅ جديد - تعديل بيانات الزيارة (للأدمن)
  update: (id, data) => api.patch(`/visits/${id}`, data),
  // ✅ جديد - تغيير حالة الزيارة
  updateStatus: (id, status) => api.patch(`/visits/${id}/status`, { status }),
};