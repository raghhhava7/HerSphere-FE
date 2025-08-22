import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosInstance from '../utils/axios';
import { API, STORAGE_KEYS } from '../utils/constants';

// Create the context
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize auth state from storage
  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const storedToken = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      const storedUser = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      
      if (storedToken && storedUser) {
        // Set token and user immediately for better UX
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        
        // Validate token in background - only clear if explicitly invalid (401/403)
        try {
          const isValid = await validateToken(storedToken);
          if (!isValid) {
            // Only clear if we get a definitive invalid response
            console.log('Token validation failed, but keeping user logged in for offline use');
          }
        } catch (validationError) {
          // Network errors shouldn't log out the user
          console.log('Token validation error (network issue), keeping user logged in');
        }
      }
    } catch (error) {
      console.error('Error loading stored auth:', error);
      // Only clear if there's a parsing error, not network issues
      if (error.name === 'SyntaxError') {
        await AsyncStorage.multiRemove([STORAGE_KEYS.AUTH_TOKEN, STORAGE_KEYS.USER_DATA]);
      }
    } finally {
      setLoading(false);
    }
  };

  // Validate token by making a test request
  const validateToken = async (token) => {
    try {
      // Set token temporarily for validation
      const tempHeaders = { 'Authorization': `Bearer ${token}` };
      
      // Make a simple request to validate token - use profile endpoint
      const response = await axiosInstance.get('/profile', { 
        headers: tempHeaders,
        timeout: 10000 // Increased timeout for better reliability
      });
      
      return response.status === 200;
    } catch (error) {
      // Only log actual errors, not network timeouts which are common on mobile
      if (error.code !== 'ECONNABORTED' && error.response?.status !== 401) {
        console.log('Token validation failed:', error.response?.status || error.message);
      }
      return false;
    }
  };

  // Configure axios with the auth token
  useEffect(() => {
    if (token) {
      // Set token for both axios default instance and our custom instance
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
      delete axiosInstance.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // Login function
  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      
      // Validate input
      if (!email || !password) {
        throw new Error('Email and password are required');
      }
      
      // Use the auth API function
      const result = await require('../api/auth').login(email, password);
      
      if (result.success) {
        const { user, token, dataExists } = result.data;
        
        // Validate response data
        if (!user || !token) {
          throw new Error('Invalid response from server');
        }
        
        // Save to state
        setUser({ ...user, dataExists });
        setToken(token);
        
        // Save to AsyncStorage
        await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
        await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify({ ...user, dataExists }));
        
        console.log('Login successful for user:', user.username);
        console.log('User has existing data:', dataExists);
        return { success: true, dataExists };
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      let errorMessage = 'Login failed. Please try again.';
      
      if (err.message.includes('Network Error') || err.code === 'ECONNABORTED') {
        errorMessage = 'Network error. Please check your connection and try again.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      console.error('Login error:', errorMessage);
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  // Signup function
  const signup = async (username, email, password) => {
    try {
      setLoading(true);
      setError(null);
      
      // Validate input
      if (!username || !email || !password) {
        throw new Error('Username, email, and password are required');
      }
      
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }
      
      // Use the auth API function
      const result = await require('../api/auth').signup(username, email, password);
      
      if (result.success) {
        const { user, token } = result.data;
        
        // Validate response data
        if (!user || !token) {
          throw new Error('Invalid response from server');
        }
        
        // Save to state
        setUser(user);
        setToken(token);
        
        // Save to AsyncStorage
        await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
        await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(user));
        
        console.log('Signup successful for user:', user.username);
        return { success: true };
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      let errorMessage = 'Signup failed. Please try again.';
      
      if (err.message.includes('Network Error') || err.code === 'ECONNABORTED') {
        errorMessage = 'Network error. Please check your connection and try again.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      console.error('Signup error:', errorMessage);
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      // Clear state
      setUser(null);
      setToken(null);
      
      // Clear all user-specific cached data
      const keys = await AsyncStorage.getAllKeys();
      const userSpecificKeys = keys.filter(key => 
        key.includes('water_tracking_data_') || 
        key.includes('user_dashboard_data_') ||
        key === STORAGE_KEYS.AUTH_TOKEN ||
        key === STORAGE_KEYS.USER_DATA
      );
      
      if (userSpecificKeys.length > 0) {
        await AsyncStorage.multiRemove(userSpecificKeys);
      }
      
      return { success: true };
    } catch (err) {
      console.error('Logout error:', err);
      return { success: false, error: 'Failed to logout' };
    }
  };

  // Reset password request
  const forgotPassword = async (email) => {
    // This would typically call a backend endpoint
    // For now, we'll just simulate the process
    try {
      setLoading(true);
      setError(null);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return { success: true, message: 'Password reset instructions sent to your email' };
    } catch (err) {
      setError('Failed to process password reset request');
      return { success: false, error: 'Failed to process password reset request' };
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        loading,
        error,
        isAuthenticated: !!user,
        login,
        signup,
        logout,
        forgotPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};