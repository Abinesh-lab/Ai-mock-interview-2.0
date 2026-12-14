import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize and verify session on mount
  useEffect(() => {
    const fetchCurrentUser = async () => {
      const storedToken = localStorage.getItem('token');
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.get('/auth/me');
        if (res.data?.success) {
          setUser(res.data.user);
          setProfile(res.data.profile);
          localStorage.setItem('user', JSON.stringify(res.data.user));
        }
      } catch (err) {
        console.warn('Session verification failed:', err.response?.data?.message || err.message);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setToken(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, []);

  const login = async (identifier, password, expectedRole) => {
    const res = await api.post('/auth/login', { identifier, password, expectedRole });
    if (res.data?.success) {
      const { token: receivedToken, user: receivedUser, profile: receivedProfile } = res.data;
      localStorage.setItem('token', receivedToken);
      localStorage.setItem('user', JSON.stringify(receivedUser));
      setToken(receivedToken);
      setUser(receivedUser);
      setProfile(receivedProfile);
      return receivedUser;
    }
    throw new Error(res.data?.message || 'Login failed.');
  };

  const sendOtp = async (email, role) => {
    const res = await api.post('/auth/send-otp', { email, role });
    if (res.data?.success) {
      return res.data;
    }
    throw new Error(res.data?.message || 'Failed to send OTP.');
  };

  const verifyOtp = async (email, otp, role) => {
    const res = await api.post('/auth/verify-otp', { email, otp, role });
    if (res.data?.success) {
      const { token: receivedToken, user: receivedUser } = res.data;
      localStorage.setItem('token', receivedToken);
      localStorage.setItem('user', JSON.stringify(receivedUser));
      setToken(receivedToken);
      setUser(receivedUser);
      setProfile(null);
      return receivedUser;
    }
    throw new Error(res.data?.message || 'OTP verification failed.');
  };

  const superadminLogin = async (username, password) => {
    const res = await api.post('/auth/superadmin-login', { username, password });
    if (res.data?.success) {
      const { token: receivedToken, user: receivedUser } = res.data;
      localStorage.setItem('token', receivedToken);
      localStorage.setItem('user', JSON.stringify(receivedUser));
      setToken(receivedToken);
      setUser(receivedUser);
      setProfile(null);
      return receivedUser;
    }
    throw new Error(res.data?.message || 'Superadmin login failed.');
  };

  const sendSignupOtp = async ({ email, username, role }) => {
    const res = await api.post('/auth/send-signup-otp', { email, username, role });
    if (res.data?.success) {
      return res.data;
    }
    throw new Error(res.data?.message || 'Failed to send verification OTP.');
  };

  const verifySignupOtp = async ({ name, username, email, password, otp, role }) => {
    const res = await api.post('/auth/verify-signup-otp', {
      name,
      username,
      email,
      password,
      otp,
      role,
    });
    if (res.data?.success) {
      const { token: receivedToken, user: receivedUser } = res.data;
      localStorage.setItem('token', receivedToken);
      localStorage.setItem('user', JSON.stringify(receivedUser));
      setToken(receivedToken);
      setUser(receivedUser);
      setProfile(null);
      return receivedUser;
    }
    throw new Error(res.data?.message || 'OTP verification failed.');
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    if (res.data?.success) {
      if (res.data.requiresApproval) {
        return { requiresApproval: true, message: res.data.message };
      }
      const { token: receivedToken, user: receivedUser, profile: receivedProfile } = res.data;
      localStorage.setItem('token', receivedToken);
      localStorage.setItem('user', JSON.stringify(receivedUser));
      setToken(receivedToken);
      setUser(receivedUser);
      setProfile(receivedProfile);
      return receivedUser;
    }
    throw new Error(res.data?.message || 'Registration failed.');
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setToken(null);
    setProfile(null);
  };

  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data?.success) {
        setUser(res.data.user);
        setProfile(res.data.profile);
        localStorage.setItem('user', JSON.stringify(res.data.user));
      }
    } catch (e) {
      console.warn('Could not refresh user profile:', e);
    }
  };

  const updateProfileState = (newProfile) => {
    setProfile(newProfile);
  };

  const value = {
    user,
    token,
    profile,
    loading,
    isAuthenticated: !!user && !!token,
    isAdmin: user?.role === 'admin',
    isCompany: user?.role === 'company',
    isStudent: user?.role === 'student',
    isTeacher: user?.role === 'teacher',
    isSuperadmin: user?.role === 'superadmin',
    login,
    sendOtp,
    verifyOtp,
    sendSignupOtp,
    verifySignupOtp,
    superadminLogin,
    register,
    logout,
    refreshUser,
    updateProfileState,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

