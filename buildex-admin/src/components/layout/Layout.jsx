import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { cn } from '../../utils/helpers';

const pageTitles = {
  '/': 'لوحة التحكم',
  '/exhibitions': 'إدارة المعارض',
  '/visits': 'إدارة الزيارات',
  '/contracts': 'إدارة العقود',
  '/agents': 'إدارة المندوبين',
  '/reports': 'التقارير',
  '/profile': 'حسابي الشخصي',
};

const getInitialCollapsed = () => {
  try {
    return localStorage.getItem('sidebar-collapsed') === 'true';
  } catch {
    return false;
  }
};

export const Layout = () => {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(() => getInitialCollapsed());

  const toggleSidebar = () => {
    const newValue = !collapsed;
    setCollapsed(newValue);
    localStorage.setItem('sidebar-collapsed', String(newValue));
  };

  const title = pageTitles[location.pathname] || 'BuildEx';

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar collapsed={collapsed} onToggle={toggleSidebar} />
      <div
        className={cn(
          'transition-all duration-300',
          collapsed ? 'mr-20' : 'mr-64'
        )}
      >
        <Header title={title} />
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};