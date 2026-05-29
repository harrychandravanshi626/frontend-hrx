import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { normalizeUser } from '../utils/user';
import AuthContext from './AuthContextObject';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize Auth State on Mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        let token = localStorage.getItem('token');
        if (!token) {
          try {
            const refreshRes = await api.post('/auth/refresh-token');
            token = refreshRes?.data?.token;
            if (token) localStorage.setItem('token', token);
          } catch {
            setUser(null);
            return;
          }
        }
        if (!token) {
          setUser(null);
          return;
        }
        try {
          const res = await api.get('/auth/profile');
          setUser(normalizeUser(res.data));
        } catch {
          const refreshRes = await api.post('/auth/refresh-token');
          const newToken = refreshRes?.data?.token;
          if (!newToken) throw new Error('Session expired');
          localStorage.setItem('token', newToken);
          const res = await api.get('/auth/profile');
          setUser(normalizeUser(res.data));
        }
      } catch {
        localStorage.removeItem('token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', {
        email: email.trim(),
        password,
      });

      const { token, user: userData } = res.data;
      if (!token) {
        return { success: false, message: 'Login failed: no token received from server' };
      }
      localStorage.setItem('token', token);
      setUser(normalizeUser(userData));

      return { success: true };
    } catch (err) {
      if (!err.response) {
        return {
          success: false,
          message:
            'Cannot reach the server. Start the backend: cd backend && npm run dev',
        };
      }
      const message = err.response?.data?.message || 'Invalid email or password';
      return { success: false, message };
    }
  };

  const googleLogin = async (tokenId) => {
    try {
      const res = await api.post('/auth/google', { tokenId });
      const { token, user: userData } = res.data;
      localStorage.setItem('token', token);
      setUser(normalizeUser(userData));
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Google Login failed';
      return { success: false, message };
    }
  };

  const register = async (userData) => {
    try {
      localStorage.removeItem('token');
      const res = await api.post('/auth/register', {
        name: userData.name?.trim(),
        email: userData.email?.trim(),
        password: userData.password,
        role: userData.role || 'Employee',
      });

      const { token, user: newUser } = res.data;
      if (!token) {
        return { success: false, message: 'Registration failed: no token received from server' };
      }
      localStorage.setItem('token', token);
      setUser(normalizeUser(newUser));

      return { success: true };
    } catch (err) {
      if (!err.response) {
        return {
          success: false,
          message: 'Cannot reach the server. Start the backend: cd backend && npm run dev',
        };
      }
      const message = err.response?.data?.message || 'Registration failed';
      return { success: false, message };
    }
  };

  const updateUser = (updatedData) => {
    setUser((prev) => normalizeUser({ ...prev, ...updatedData }));
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // no-op
    }
    localStorage.removeItem('token');
    setUser(null);
  };

  const forgotPassword = async (email) => {
    try {
      const res = await api.post('/auth/forgot-password', { email });
      return { success: true, message: res.data.message };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to send reset email';
      return { success: false, message };
    }
  };

  const resetPassword = async (token, password) => {
    try {
      const res = await api.post(`/auth/reset-password/${token}`, { password });
      return { success: true, message: res.data.message };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to reset password';
      return { success: false, message };
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, googleLogin, forgotPassword, resetPassword, register, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
