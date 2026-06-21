import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { authAPI } from '../../api/auth.api';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

export const AddAgentModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const resetForm = () => {
    setFormData({ name: '', email: '', password: '', phone: '' });
    setErrors({});
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'الاسم مطلوب';
    if (!formData.email.trim()) {
      newErrors.email = 'البريد الإلكتروني مطلوب';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'البريد الإلكتروني غير صحيح';
    }
    if (!formData.password) {
      newErrors.password = 'كلمة المرور مطلوبة';
    } else if (formData.password.length < 6) {
      newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await authAPI.register({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        phone: formData.phone.trim() || undefined,
        role: 'agent',
      });
      toast.success(`تم إضافة المندوب ${formData.name} بنجاح ✅`);
      resetForm();
      onSuccess();
      onClose();
    } catch (error) {
      const msg =
        error.response?.data?.message || 'فشل إضافة المندوب';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="إضافة مندوب جديد" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-700 mb-4">
          💡 سيتم إنشاء حساب مندوب جديد يمكنه تسجيل الدخول عبر تطبيق Flutter
        </div>

        <Input
          label="الاسم الكامل *"
          type="text"
          placeholder="مثال: أحمد محمد"
          value={formData.name}
          onChange={(e) => handleChange('name', e.target.value)}
          error={errors.name}
        />

        <Input
          label="البريد الإلكتروني *"
          type="email"
          placeholder="agent@buildex.com"
          value={formData.email}
          onChange={(e) => handleChange('email', e.target.value)}
          error={errors.email}
        />

        <Input
          label="كلمة المرور * (6 أحرف على الأقل)"
          type="password"
          placeholder="••••••••"
          value={formData.password}
          onChange={(e) => handleChange('password', e.target.value)}
          error={errors.password}
        />

        <Input
          label="رقم الهاتف (اختياري)"
          type="tel"
          placeholder="0501234567"
          value={formData.phone}
          onChange={(e) => handleChange('phone', e.target.value)}
        />

        <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
          <Button type="submit" loading={loading} className="flex-1">
            <UserPlus className="w-4 h-4" />
            {loading ? 'جاري الإضافة...' : 'إضافة المندوب'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={loading}
          >
            إلغاء
          </Button>
        </div>
      </form>
    </Modal>
  );
};