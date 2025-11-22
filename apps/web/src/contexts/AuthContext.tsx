'use client';

import { createContext, useContext, ReactNode, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api/client';
import { getErrorMessage, getErrorStatus } from '@/lib/utils/error';

export interface User {
  id: string;
  email: string;
  name: string;
  // Add any additional user properties here
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const clearError = useCallback(() => setError(null), []);

  const checkAuth = useCallback(async () => {
    try {
      setLoading(true);
      const userData = await api.get<User>('/auth/me');
      setUser(userData);
      setError(null);
    } catch (err) {
      // Clear user data on auth failure
      setUser(null);
      localStorage.removeItem('token');
      
      // Only set error if it's not a 401 (unauthorized)
      if (getErrorStatus(err) !== 401) {
        setError('Failed to check authentication status');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      const { user: userData, token } = await api.post<{ user: User; token: string }>(
        '/auth/login',
        { email, password }
      );
      
      localStorage.setItem('token', token);
      setUser(userData);
      setError(null);
      router.push('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err) || 'Failed to login. Please check your credentials.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      setLoading(true);
      await api.post('/auth/register', { name, email, password });
      await login(email, password);
    } catch (err) {
      setError(getErrorMessage(err) || 'Failed to register. Please try again.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    router.push('/login');
  };

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
