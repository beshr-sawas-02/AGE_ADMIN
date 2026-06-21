import api from './axios';

export const exhibitionsAPI = {
  // قائمة المعارض (all=false للنشطة فقط)
  getAll: (activeOnly = false) =>
    api.get(`/exhibitions${activeOnly ? '?all=false' : ''}`),

  // تفاصيل معرض
  getById: (id) => api.get(`/exhibitions/${id}`),

  // إنشاء معرض
  create: (data) => api.post('/exhibitions', data),

  // تعديل معرض
  update: (id, data) => api.patch(`/exhibitions/${id}`, data),

  // حذف معرض (مع force للإخفاء)
  delete: (id, force = false) =>
    api.delete(`/exhibitions/${id}${force ? '?force=true' : ''}`),

  // زيارات معرض معين
  getVisits: (id) => api.get(`/exhibitions/${id}/visits`),

  // تصدير زيارات معرض
  exportVisits: (id) =>
    api.get(`/exhibitions/${id}/visits/export`, { responseType: 'blob' }),
};