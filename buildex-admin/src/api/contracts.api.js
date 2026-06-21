import api from './axios';

export const contractsAPI = {
  // إنشاء عقد جديد
  create: (data) => api.post('/contracts', data),

  // كل العقود (للأدمن)
  getAll: () => api.get('/contracts/all'),

  // تفاصيل عقد
  getById: (id) => api.get(`/contracts/${id}`),

  // عقد زيارة معينة
  getByVisit: (visitId) => api.get(`/contracts/by-visit/${visitId}`),

  // إحصائيات الأدمن
  getAdminStats: () => api.get('/contracts/admin/stats'),

  // تحديث عقد
  update: (id, data) => api.patch(`/contracts/${id}`, data),

  // تغيير حالة دفعة
  updatePaymentStatus: (contractId, paymentIndex, data) =>
    api.patch(`/contracts/${contractId}/payments/${paymentIndex}`, data),

  // حذف عقد
  delete: (id) => api.delete(`/contracts/${id}`),
};