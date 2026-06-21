import { useState, useEffect } from 'react';
import { Save, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { usersAPI } from '../../api/users.api';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

export const EditAgentModal = ({ isOpen, onClose, onSuccess, agent }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
  });
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('info'); // info | password

  useEffect(() => {
    if (agent) {
      setFormData({
        name: agent.name || '',
        phone: agent.phone || '',
      });
    }
  }, [agent]);

  const handleUpdateInfo = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('الاسم مطلوب');
      return;
    }

    setLoading(true);
    try {
      await usersAPI.update(agent._id, {
        name: formData.name.trim(),
        phone: formData.phone.trim() || undefined,
      });
      toast.success('تم تحديث البيانات بنجاح ✅');
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'فشل التحديث');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }

    if (!confirm(`هل أنت متأكد من تغيير كلمة مرور ${agent.name}؟`)) return;

    setPasswordLoading(true);
    try {
      // نستخدم endpoint تحديث المستخدم لتغيير كلمة المرور
      // ملاحظة: الباك اند تبعك بيستخدم bcrypt في schema، فنحتاج endpoint خاص
      // هلأ رح نستخدم نفس /users/:id لكن رح نحتاج تعديل الباك اند بعدين
      await usersAPI.update(agent._id, { password: newPassword });
      toast.success('تم تغيير كلمة المرور بنجاح ✅');
      setNewPassword('');
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'فشل تغيير كلمة المرور');
    } finally {
      setPasswordLoading(false);
    }
  };

  if (!agent) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`تعديل: ${agent.name}`}
      size="md"
    >
      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 mb-6 -mt-2">
        <button
          onClick={() => setActiveTab('info')}
          className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 ${
            activeTab === 'info'
              ? 'text-primary-600 border-primary-600'
              : 'text-gray-500 border-transparent hover:text-gray-700'
          }`}
        >
          📝 المعلومات
        </button>
        <button
          onClick={() => setActiveTab('password')}
          className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 ${
            activeTab === 'password'
              ? 'text-primary-600 border-primary-600'
              : 'text-gray-500 border-transparent hover:text-gray-700'
          }`}
        >
          🔒 كلمة المرور
        </button>
      </div>

      {/* Info Tab */}
      {activeTab === 'info' && (
        <form onSubmit={handleUpdateInfo} className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
            📧 البريد الإلكتروني: <span className="font-mono">{agent.email}</span>
            <p className="text-xs text-gray-400 mt-1">
              البريد الإلكتروني لا يمكن تعديله
            </p>
          </div>

          <Input
            label="الاسم الكامل *"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />

          <Input
            label="رقم الهاتف"
            type="tel"
            placeholder="0501234567"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />

          <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
            <Button type="submit" loading={loading} className="flex-1">
              <Save className="w-4 h-4" />
              حفظ التغييرات
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              إلغاء
            </Button>
          </div>
        </form>
      )}

      {/* Password Tab */}
      {activeTab === 'password' && (
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-700">
            ⚠️ تنبيه: سيتم تغيير كلمة المرور للمندوب {agent.name}. تأكد من إبلاغه
            بكلمة المرور الجديدة.
          </div>

          <Input
            label="كلمة المرور الجديدة * (6 أحرف على الأقل)"
            type="password"
            placeholder="••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
            <Button
              type="submit"
              loading={passwordLoading}
              variant="danger"
              className="flex-1"
            >
              <Lock className="w-4 h-4" />
              تغيير كلمة المرور
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={passwordLoading}
            >
              إلغاء
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};