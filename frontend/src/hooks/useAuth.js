/**
 * useAuth Hook
 * Custom hook for managing authentication state and user information
 */

import { useContext, createContext, useState, useCallback } from 'react';

// Create Auth Context
export const AuthContext = createContext(null);

/**
 * Auth Provider Component - Wrap your app with this
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const login = useCallback(async (credentials) => {
    setLoading(true);
    try {
      // Mock login - replace with actual API call
      const response = await mockLoginAPI(credentials);
      setUser(response.user);
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setError(null);
      return response.user;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  }, []);

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  }, []);

  const checkAuth = useCallback(async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      // Verify token with backend
      const response = await mockVerifyToken(token);
      setUser(response.user);
      setError(null);
    } catch (err) {
      setUser(null);
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const value = {
    user,
    loading,
    error,
    login,
    logout,
    updateUser,
    checkAuth,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * useAuth Hook - Use this in components to access auth state
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

/**
 * Mock API calls - Replace with real API endpoints
 */
const mockLoginAPI = async (credentials) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        token: 'mock-jwt-token-' + Date.now(),
        user: {
          id: '1',
          name: 'John Doe',
          email: credentials.email,
          role: 'admin', // Change based on login
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
          permissions: [],
        },
      });
    }, 500);
  });
};

const mockVerifyToken = async (token) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        user: {
          id: '1',
          name: 'John Doe',
          email: 'john@example.com',
          role: 'admin',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
          permissions: [],
        },
      });
    }, 300);
  });
};
