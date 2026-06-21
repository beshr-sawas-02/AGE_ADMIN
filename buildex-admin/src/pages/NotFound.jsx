import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-primary-600 mb-4">404</h1>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">الصفحة غير موجودة</h2>
        <p className="text-gray-500 mb-6">
          الصفحة التي تبحث عنها غير موجودة أو تم حذفها
        </p>
        <Link to="/">
          <Button>
            <Home className="w-4 h-4" />
            العودة للوحة التحكم
          </Button>
        </Link>
      </div>
    </div>
  );
};