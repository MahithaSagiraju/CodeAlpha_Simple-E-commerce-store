import { createContext, useContext, useState, useEffect } from 'react';
import api, { getStoredUser } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = getStoredUser();
    return stored?.token ? stored : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const onSessionExpired = () => {
      setUser(null);
      toast.error('Session expired. Please login again.');
    };
    window.addEventListener('auth:session-expired', onSessionExpired);
    return () => window.removeEventListener('auth:session-expired', onSessionExpired);
  }, []);

  useEffect(() => {
    const init = async () => {
      const stored = getStoredUser();
      if (!stored?.token) {
        if (stored) localStorage.removeItem('user');
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get('/auth/profile');
        const updated = { ...stored, ...data.data, token: stored.token };
        setUser(updated);
        localStorage.setItem('user', JSON.stringify(updated));
      } catch {
        setUser(null);
        localStorage.removeItem('user');
      }
      setLoading(false);
    };
    init();
  }, []);

  const saveUser = (userData) => {
    if (!userData?.token) return;
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const register = async (formData) => {
    const { data } = await api.post('/auth/register', formData);
    saveUser(data.data);
    toast.success('Account created successfully!');
    return data.data;
  };

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    saveUser(data.data);
    toast.success(`Welcome back, ${data.data.name}!`);
    return data.data;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    toast.success('Logged out successfully');
  };

  const updateProfile = async (profileData) => {
    const { data } = await api.put('/auth/profile', profileData);
    saveUser(data.data);
    toast.success('Profile updated!');
    return data.data;
  };

  const isAdmin = user?.role === 'admin';
  const isAuthenticated = !!(user?.token);

  return (
    <AuthContext.Provider
      value={{ user, loading, register, login, logout, updateProfile, isAdmin, isAuthenticated }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
