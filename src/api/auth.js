import { API } from '../utils/constants';
import { createSimpleAxiosInstance } from '../services/simpleConnectionService';

// Global axios instance for auth
let axiosInstance = null;

// Get or create axios instance
const getAxiosInstance = () => {
  if (!axiosInstance) {
    console.log('🔄 Creating simple axios instance for authentication...');
    axiosInstance = createSimpleAxiosInstance();
  }
  return axiosInstance;
};

/**
 * Login with email and password
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise} - API response
 */
export const login = async (email, password) => {
  try {
    console.log('🔐 Attempting login...');
    const instance = getAxiosInstance();
    
    const response = await instance.post(API.ENDPOINTS.AUTH.LOGIN, {
      username: email, // Backend accepts email in username field
      password,
    });
    
    console.log('✅ Login successful!');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Login failed:', error.message);
    return { 
      success: false, 
      error: error.response?.data?.error || 'Login failed. Please check your connection and try again.' 
    };
  }
};

/**
 * Register a new user
 * @param {string} username - User's username
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise} - API response
 */
export const signup = async (username, email, password) => {
  try {
    console.log('📝 Attempting signup...');
    const instance = getAxiosInstance();
    
    const response = await instance.post(API.ENDPOINTS.AUTH.SIGNUP, {
      username,
      email,
      password,
    });
    
    console.log('✅ Signup successful!');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Signup failed:', error.message);
    return { 
      success: false, 
      error: error.response?.data?.error || 'Signup failed. Please check your connection and try again.' 
    };
  }
};