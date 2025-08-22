import { profileApi } from '../api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../utils/constants';

const DATA_STORAGE_KEY = 'user_dashboard_data';

// Helper function to get user-specific storage key
const getUserStorageKey = async () => {
  try {
    const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
    if (userData) {
      const user = JSON.parse(userData);
      return `${DATA_STORAGE_KEY}_${user.id}`;
    }
    return DATA_STORAGE_KEY; // Fallback to global key if no user
  } catch (error) {
    console.error('Error getting user storage key:', error);
    return DATA_STORAGE_KEY;
  }
};

/**
 * Load all user data from the server
 * @returns {Promise} - Dashboard data
 */
export const loadUserData = async () => {
  try {
    console.log('📊 Loading user dashboard data...');
    const result = await profileApi.getDashboardData();
    
    if (result.success) {
      // Cache the data locally with user-specific key
      const userStorageKey = await getUserStorageKey();
      await AsyncStorage.setItem(userStorageKey, JSON.stringify(result.data));
      console.log('✅ User data loaded and cached successfully');
      return { success: true, data: result.data };
    } else {
      console.error('❌ Failed to load user data:', result.error);
      return { success: false, error: result.error };
    }
  } catch (error) {
    console.error('❌ Error loading user data:', error);
    return { success: false, error: 'Failed to load user data' };
  }
};

/**
 * Get cached user data from local storage
 * @returns {Promise} - Cached data or null
 */
export const getCachedUserData = async () => {
  try {
    const userStorageKey = await getUserStorageKey();
    const cachedData = await AsyncStorage.getItem(userStorageKey);
    if (cachedData) {
      return JSON.parse(cachedData);
    }
    return null;
  } catch (error) {
    console.error('Error getting cached data:', error);
    return null;
  }
};

/**
 * Clear cached user data
 */
export const clearCachedUserData = async () => {
  try {
    const userStorageKey = await getUserStorageKey();
    await AsyncStorage.removeItem(userStorageKey);
    console.log('🗑️ Cached user data cleared');
  } catch (error) {
    console.error('Error clearing cached data:', error);
  }
};

/**
 * Sync user data - load from server and update cache
 * @returns {Promise} - Sync result
 */
export const syncUserData = async () => {
  try {
    console.log('🔄 Syncing user data...');
    
    // Load fresh data from server
    const result = await loadUserData();
    
    if (result.success) {
      console.log('✅ User data synced successfully');
      return result;
    } else {
      // If server fails, try to return cached data
      const cachedData = await getCachedUserData();
      if (cachedData) {
        console.log('⚠️ Using cached data due to sync failure');
        return { success: true, data: cachedData, fromCache: true };
      } else {
        return result;
      }
    }
  } catch (error) {
    console.error('❌ Error syncing user data:', error);
    return { success: false, error: 'Failed to sync user data' };
  }
};