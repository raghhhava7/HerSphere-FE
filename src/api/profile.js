import { API } from '../utils/constants';
import { createSimpleAxiosInstance } from '../services/simpleConnectionService';

// Global axios instance for profile
let axiosInstance = null;

// Get or create axios instance
const getAxiosInstance = () => {
  if (!axiosInstance) {
    console.log('🔄 Creating simple axios instance for profile...');
    axiosInstance = createSimpleAxiosInstance();
  }
  return axiosInstance;
};

/**
 * Get user profile
 * @returns {Promise} - API response
 */
export const getProfile = async () => {
  try {
    console.log('👤 Fetching user profile...');
    const instance = getAxiosInstance();
    
    const response = await instance.get(API.ENDPOINTS.PROFILE.GET);
    
    console.log('✅ Profile fetched successfully!');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Failed to fetch profile:', error.message);
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to fetch profile. Please check your connection and try again.' 
    };
  }
};

/**
 * Update user profile
 * @param {Object} profileData - Profile data to update
 * @returns {Promise} - API response
 */
export const updateProfile = async (profileData) => {
  try {
    console.log('📝 Updating user profile...');
    const instance = getAxiosInstance();
    
    const response = await instance.put(API.ENDPOINTS.PROFILE.UPDATE, profileData);
    
    console.log('✅ Profile updated successfully!');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Failed to update profile:', error.message);
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to update profile. Please check your connection and try again.' 
    };
  }
};

/**
 * Get dashboard data (all user data)
 * @returns {Promise} - API response
 */
export const getDashboardData = async () => {
  try {
    console.log('📊 Fetching dashboard data...');
    const instance = getAxiosInstance();
    
    const response = await instance.get(API.ENDPOINTS.PROFILE.DASHBOARD);
    
    console.log('✅ Dashboard data fetched successfully!');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Failed to fetch dashboard data:', error.message);
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to fetch dashboard data. Please check your connection and try again.' 
    };
  }
};
