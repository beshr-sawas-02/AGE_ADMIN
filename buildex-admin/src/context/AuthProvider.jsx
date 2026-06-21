import { useState } from 'react';
import { AuthContext } from './AuthContext';
import { authAPI } from '../api/auth.api';

// دالة للحصول على المستخدم المخزن (lazy initial state)
const getStoredUser = () => {
  try {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (storedUser && token) {
      return JSON.parse(storedUser);
    }
  } catch {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }
  return null;
};

export const AuthProvider = ({ children }) => {
  // lazy initializer — بيشتغل مرة واحدة فقط عند أول render
  const [user, setUser] = useState(() => getStoredUser());

  const login = async (credentials) => {
    const response = await authAPI.login(credentials);
    const { token, user: userData } = response;

    // تحقق أن المستخدم admin
    if (userData.role !== 'admin') {
      throw new Error('هذه اللوحة مخصصة للمدراء فقط');
    }

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        loading: false,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};