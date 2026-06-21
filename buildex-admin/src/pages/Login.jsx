import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Mail, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login({ email, password });
      toast.success('تم تسجيل الدخول بنجاح');
      navigate('/');
    } catch (error) {
      const msg =
        error.response?.data?.message || error.message || 'فشل تسجيل الدخول';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-xl mb-4">
            <Building2 className="w-10 h-10 text-primary-900" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">BuildEx Admin</h1>
          <p className="text-primary-200">لوحة تحكم إدارة المعارض</p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-1">مرحباً بعودتك 👋</h2>
          <p className="text-gray-500 mb-6">سجّل دخولك للوصول إلى لوحة التحكم</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="relative">
              <Mail className="absolute right-3 top-9 w-5 h-5 text-gray-400" />
              <Input
                label="البريد الإلكتروني"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@buildex.com"
                required
                className="pr-10"
              />
            </div>

            <div className="relative">
              <Lock className="absolute right-3 top-9 w-5 h-5 text-gray-400" />
              <Input
                label="كلمة المرور"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="pr-10"
              />
            </div>

            <Button
              type="submit"
              loading={loading}
              className="w-full"
              size="lg"
            >
              {loading ? 'جاري الدخول...' : 'تسجيل الدخول'}
            </Button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-6">
            هذه اللوحة مخصصة لمدراء النظام فقط
          </p>
        </div>
      </div>
    </div>
  );
};