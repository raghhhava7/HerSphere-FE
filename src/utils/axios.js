import axios from 'axios';
import { API } from './constants';
import { Platform } from 'react-native';

// Helper function to determine the correct base URL based on platform
const getBaseUrl = () => {
  // For development, try multiple connection strategies
  if (__DEV__) {
    if (Platform.OS === 'android') {
      // Try Android emulator localhost mapping first
      return 'http://10.0.2.2:3001';
    } else if (Platform.OS === 'ios') {
      // Use localhost for iOS simulator in development
      return 'http://localhost:3001';
    }
  }
  
  // Default to the configured BASE_URL for production
  return API.BASE_URL;
};

// Fallback URLs to try if primary fails
const getFallbackUrls = () => {
  if (__DEV__ && Platform.OS === 'android') {
    return [
      'http://10.0.2.2:3001',
      'http://localhost:3001',
      'http://127.0.0.1:3001',
      'http://10.37.63.88:3001'
    ];
  }
  return [getBaseUrl()];
};

// Create an axios instance with default config
const axiosInstance = axios.create({
  baseURL: getBaseUrl(),
  timeout: 30000, // Significantly increased timeout for mobile networks with potential connectivity issues
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // You can modify the request config here (add tokens, etc.)
    console.log(`[${Platform.OS}] Making ${config.method.toUpperCase()} request to: ${config.baseURL}${config.url}`);
    
    // Add a timestamp to help with debugging
    const timestamp = new Date().toISOString();
    console.log(`Request timestamp: ${timestamp}`);
    
    return config;
  },
  (error) => {
    console.error(`[${Platform.OS}] Request setup error:`, error);
    return Promise.reject(error);
  }
);

// Add a response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    // Any status code within the range of 2xx causes this function to trigger
    console.log(`[${Platform.OS}] Response from ${response.config.url}: Status ${response.status}`);
    return response;
  },
  async (error) => {
    // Any status codes outside the range of 2xx cause this function to trigger
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error(`[${Platform.OS}] Error response from ${error.config?.url}: Status ${error.response.status}`);
      console.error('Error data:', error.response.data);
      
      // Handle token expiration
      if (error.response.status === 401 || error.response.status === 403) {
        const errorMessage = error.response.data?.error;
        if (errorMessage && (errorMessage.includes('expired') || errorMessage.includes('Invalid token'))) {
          // Token is expired or invalid, clear auth data
          try {
            const AsyncStorage = require('@react-native-async-storage/async-storage').default;
            const { STORAGE_KEYS } = require('./constants');
            await AsyncStorage.multiRemove([STORAGE_KEYS.AUTH_TOKEN, STORAGE_KEYS.USER_DATA]);
            
            // Clear axios headers
            delete axiosInstance.defaults.headers.common['Authorization'];
            
            console.log('Token expired, cleared auth data');
          } catch (clearError) {
            console.error('Error clearing auth data:', clearError);
          }
        }
      }
    } else if (error.request) {
      // The request was made but no response was received
      console.error(`[${Platform.OS}] No response received. Network error possible.`);
      console.error('Request details:', {
        url: error.config?.url,
        baseURL: error.config?.baseURL,
        method: error.config?.method,
        timeout: error.config?.timeout
      });
      
      // Check if it's a timeout issue
      if (error.code === 'ECONNABORTED') {
        console.error('Request timed out. Please check server availability or increase timeout.');
      }
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error(`[${Platform.OS}] Error setting up request:`, error.message);
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;