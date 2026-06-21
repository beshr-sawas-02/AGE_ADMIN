import { useState } from 'react';
import { User, Mail, Phone, Lock, Save, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { usersAPI } from '../api/users.api';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export const Profile = () => {
  const { user, logout } = useAuth();

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [passwordData, setPasswordData] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!profileData.name.trim()) {
      toast.error('الاسم مطلوب');
      return;
    }

    setProfileLoading(true);
    try {
      await usersAPI.update(user._id || user.id, {
        name: profileData.name.trim(),
        phone: profileData.phone.trim() || undefined,
      });

      // تحديث localStorage
      const updatedUser = {
        ...user,
        name: profileData.name.trim(),
        phone: profileData.phone.trim(),
      };
      localStorage.setItem('user', JSON.stringify(updatedUser));

      toast.success('تم تحديث البيانات بنجاح ✅');

      // إعادة تحميل الصفحة لتحديث الـ Context
      setTimeout(() => window.location.reload(), 800);
    } catch (error) {
      toast.error(error.response?.data?.message || 'فشل التحديث');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword.length < 6) {
      toast.error('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('كلمتا المرور غير متطابقتين');
      return;
    }

    if (!confirm('سيتم تسجيل خروجك بعد تغيير كلمة المرور. هل تريد المتابعة؟')) {
      return;
    }

    setPasswordLoading(true);
    try {
      await usersAPI.changePassword({ newPassword: passwordData.newPassword });
      toast.success('تم تغيير كلمة المرور بنجاح ✅');
      setTimeout(() => logout(), 1500);
    } catch (error) {
      toast.error(error.response?.data?.message || 'فشل تغيير كلمة المرور');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Card */}
      <Card>
        <div className="flex items-center gap-6">
          <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-primary-700 text-white rounded-2xl flex items-center justify-center text-4xl font-bold shadow-lg">
            {user?.name?.charAt(0) || 'A'}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold text-gray-800">{user?.name}</h2>
              <Badge variant="primary">
                <Shield className="w-3 h-3 inline ml-1" />
                مدير النظام
              </Badge>
            </div>
            <div className="flex items-center gap-2 text-gray-500">
              <Mail className="w-4 h-4" />
              <span>{user?.email}</span>
            </div>
            {user?.phone && (
              <div className="flex items-center gap-2 text-gray-500 mt-1">
                <Phone className="w-4 h-4" />
                <span>{user.phone}</span>
              </div>
            )}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Update Profile */}
        <Card>
          <CardHeader>
            <CardTitle>
              <User className="w-5 h-5 inline ml-2" />
              تعديل المعلومات الشخصية
            </CardTitle>
          </CardHeader>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
              📧 البريد الإلكتروني:{' '}
              <span className="font-mono">{user?.email}</span>
              <p className="text-xs text-gray-400 mt-1">
                لا يمكن تعديل البريد الإلكتروني
              </p>
            </div>

            <Input
              label="الاسم الكامل"
              value={profileData.name}
              onChange={(e) =>
                setProfileData({ ...profileData, name: e.target.value })
              }
              placeholder="اسمك الكامل"
            />

            <Input
              label="رقم الهاتف"
              type="tel"
              value={profileData.phone}
              onChange={(e) =>
                setProfileData({ ...profileData, phone: e.target.value })
              }
              placeholder="0501234567"
            />

            <Button type="submit" loading={profileLoading} className="w-full">
              <Save className="w-4 h-4" />
              حفظ التغييرات
            </Button>
          </form>
        </Card>

        {/* Change Password */}
        <Card>
          <CardHeader>
            <CardTitle>
              <Lock className="w-5 h-5 inline ml-2" />
              تغيير كلمة المرور
            </CardTitle>
          </CardHeader>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-700">
              ⚠️ سيتم تسجيل خروجك بعد تغيير كلمة المرور لحماية حسابك
            </div>

            <Input
              label="كلمة المرور الجديدة"
              type="password"
              placeholder="••••••••"
              value={passwordData.newPassword}
              onChange={(e) =>
                setPasswordData({
                  ...passwordData,
                  newPassword: e.target.value,
                })
              }
            />

            <Input
              label="تأكيد كلمة المرور"
              type="password"
              placeholder="••••••••"
              value={passwordData.confirmPassword}
              onChange={(e) =>
                setPasswordData({
                  ...passwordData,
                  confirmPassword: e.target.value,
                })
              }
            />

            <Button
              type="submit"
              loading={passwordLoading}
              variant="danger"
              className="w-full"
            >
              <Lock className="w-4 h-4" />
              تغيير كلمة المرور
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};