import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  MapPin,
  FileText,
  LogOut,
  Building2,
  ChevronRight,
  ChevronLeft,
  UserCircle,
  FileSignature,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../utils/helpers';

const menuItems = [
  { path: '/', label: 'لوحة التحكم', icon: LayoutDashboard },
  { path: '/exhibitions', label: 'المعارض', icon: Calendar },
  { path: '/visits', label: 'الزيارات', icon: MapPin },
  { path: '/contracts', label: 'العقود', icon: FileSignature },
  { path: '/agents', label: 'المندوبين', icon: Users },
  { path: '/reports', label: 'التقارير', icon: FileText },
  { path: '/profile', label: 'حسابي', icon: UserCircle },
];

export const Sidebar = ({ collapsed, onToggle }) => {
  const { user, logout } = useAuth();

  return (
    <aside
      className={cn(
        'bg-primary-900 text-white min-h-screen flex flex-col fixed right-0 top-0 shadow-xl transition-all duration-300 z-20',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      <div className="p-4 border-b border-primary-800 flex items-center justify-between">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center flex-shrink-0">
              <Building2 className="w-6 h-6 text-primary-900" />
            </div>
            <div className="overflow-hidden">
              <h1 className="text-lg font-bold whitespace-nowrap">BuildEx</h1>
              <p className="text-xs text-primary-200 whitespace-nowrap">
                لوحة التحكم
              </p>
            </div>
          </div>
        )}

        {collapsed && (
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center mx-auto">
            <Building2 className="w-6 h-6 text-primary-900" />
          </div>
        )}

        <button
          onClick={onToggle}
          className={cn(
            'p-1.5 hover:bg-primary-800 rounded-lg transition-colors text-white',
            collapsed && 'absolute -left-3 top-8 bg-primary-900 border-2 border-primary-700 shadow-lg'
          )}
          title={collapsed ? 'فتح القائمة' : 'طي القائمة'}
        >
          {collapsed ? (
            <ChevronLeft className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              title={collapsed ? item.label : ''}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200',
                  collapsed && 'justify-center',
                  isActive
                    ? 'bg-white text-primary-900 font-semibold shadow-md'
                    : 'text-primary-100 hover:bg-primary-800'
                )
              }
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-primary-800">
        {!collapsed && (
          <div className="mb-3 px-2 overflow-hidden">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-primary-200 truncate">{user?.email}</p>
          </div>
        )}

        <button
          onClick={logout}
          title={collapsed ? 'تسجيل الخروج' : ''}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-primary-100 hover:bg-red-500 hover:text-white transition-all',
            collapsed && 'justify-center'
          )}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span className="whitespace-nowrap">تسجيل الخروج</span>}
        </button>
      </div>
    </aside>
  );
};