'use client';

import { apiClient } from '@/lib/api';
import { ApiResponse, AuthResponse, LoginData, RegisterData, User } from '@/types';
import Cookies from 'js-cookie';
import React, { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user;

  useEffect(() => {
    const initAuth = async () => {
      const token = Cookies.get('token');
      const userData = Cookies.get('user');

      if (token && userData) {
        try {
          setUser(JSON.parse(userData));
          // Verify token is still valid by fetching profile
          const response = await apiClient.get<ApiResponse<User>>('/auth/profile');
          setUser(response.data);
        } catch (error) {
          // Token is invalid, clear auth data
          Cookies.remove('token');
          Cookies.remove('user');
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (data: LoginData) => {
    try {
      setIsLoading(true);
      const response = await apiClient.post<AuthResponse>('/auth/login', data);
      
      const { user: userData, token } = response.data;
      
      // Store token and user data
      Cookies.set('token', token, { expires: 7 }); // 7 days
      Cookies.set('user', JSON.stringify(userData), { expires: 7 });
      
      setUser(userData);
      toast.success('Login successful!');
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterData) => {
    try {
      setIsLoading(true);
      const response = await apiClient.post<AuthResponse>('/auth/register', data);
      
      const { user: userData, token } = response.data;
      
      // Store token and user data
      Cookies.set('token', token, { expires: 7 }); // 7 days
      Cookies.set('user', JSON.stringify(userData), { expires: 7 });
      
      setUser(userData);
      toast.success('Registration successful!');
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    Cookies.remove('token');
    Cookies.remove('user');
    setUser(null);
    toast.success('Logged out successfully');
  };

  const updateProfile = async (data: Partial<User>) => {
    try {
      const response = await apiClient.put<ApiResponse<User>>('/auth/profile', data);
      const updatedUser = response.data;
      
      setUser(updatedUser);
      Cookies.set('user', JSON.stringify(updatedUser), { expires: 7 });
      toast.success('Profile updated successfully!');
    } catch (error) {
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}