import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../utils/constants';
import { createAxiosInstance } from './connectionService';

// Global axios instance
let axiosInstance = null;

// Initialize axios instance
const getAxiosInstance = async () => {
  if (!axiosInstance) {
    axiosInstance = await createAxiosInstance();
  }
  return axiosInstance;
};

// Helper function to get auth token
const getAuthToken = async () => {
  try {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    return token;
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
};

// Helper function to set auth header
const setAuthHeader = async (instance) => {
  const token = await getAuthToken();
  if (token && instance) {
    instance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }
  return instance;
};

// Health Upload Services
export const healthUploadService = {
  // Upload health document
  uploadDocument: async (fileUri, fileType, fileName, title, description) => {
    try {
      const instance = await getAxiosInstance();
      await setAuthHeader(instance);
      
      const formData = new FormData();
      formData.append('file', {
        uri: fileUri,
        type: fileType,
        name: fileName,
      });
      formData.append('description', `${title}${description ? ` - ${description}` : ''}`);

      const response = await instance.post('/health/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return { success: true, data: response.data };
    } catch (error) {
      console.error('Upload document error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to upload document' 
      };
    }
  },

  // Get all health uploads
  getUploads: async () => {
    try {
      const instance = await getAxiosInstance();
      await setAuthHeader(instance);
      const response = await instance.get('/health/uploads');
      return { success: true, data: response.data.uploads };
    } catch (error) {
      console.error('Get uploads error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to get uploads' 
      };
    }
  }
};

// Period Tracker Services
export const periodService = {
  // Add period entry
  addEntry: async (date, isActive, painLevel, notes) => {
    try {
      const instance = await getAxiosInstance();
      await setAuthHeader(instance);
      const response = await instance.post('/health/period', {
        pain_start_date: date,
        notes: `Active: ${isActive}, Pain Level: ${painLevel || 0}/10${notes ? `, Notes: ${notes}` : ''}`
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Add period entry error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to add period entry' 
      };
    }
  },

  // Get period entries
  getEntries: async () => {
    try {
      const instance = await getAxiosInstance();
      await setAuthHeader(instance);
      const response = await instance.get('/health/period');
      return { success: true, data: response.data.entries };
    } catch (error) {
      console.error('Get period entries error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to get period entries' 
      };
    }
  }
};

// Water Intake Services
export const waterService = {
  // Add/Update water intake
  updateIntake: async (date, amount) => {
    try {
      const instance = await getAxiosInstance();
      await setAuthHeader(instance);
      const response = await instance.post('/health/water', {
        date,
        amount_ml: amount
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Update water intake error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to update water intake' 
      };
    }
  },

  // Get water intake entries
  getEntries: async () => {
    try {
      const instance = await getAxiosInstance();
      await setAuthHeader(instance);
      const response = await instance.get('/health/water');
      return { success: true, data: response.data.entries };
    } catch (error) {
      console.error('Get water entries error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to get water entries' 
      };
    }
  }
};

// Exercise Services
export const exerciseService = {
  // Add exercise entry
  addEntry: async (date, activityType, footsteps) => {
    try {
      const instance = await getAxiosInstance();
      await setAuthHeader(instance);
      const response = await instance.post('/health/exercise', {
        date,
        activity_type: activityType,
        footsteps: parseInt(footsteps)
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Add exercise entry error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to add exercise entry' 
      };
    }
  },

  // Get exercise entries
  getEntries: async () => {
    try {
      const instance = await getAxiosInstance();
      await setAuthHeader(instance);
      const response = await instance.get('/health/exercise');
      return { success: true, data: response.data.entries };
    } catch (error) {
      console.error('Get exercise entries error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to get exercise entries' 
      };
    }
  },

  // Delete exercise entry
  deleteEntry: async (exerciseId) => {
    try {
      const instance = await getAxiosInstance();
      await setAuthHeader(instance);
      const response = await instance.delete(`/health/exercise/${exerciseId}`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Delete exercise entry error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to delete exercise entry' 
      };
    }
  }
};

// Kriya Services
export const kriyaService = {
  // Add/Update kriya entry
  updateEntry: async (date, notes, completed = true) => {
    try {
      const instance = await getAxiosInstance();
      await setAuthHeader(instance);
      const response = await instance.post('/health/kriya', {
        date,
        notes,
        completed
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Update kriya entry error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to update kriya entry' 
      };
    }
  },

  // Get kriya entries
  getEntries: async () => {
    try {
      const instance = await getAxiosInstance();
      await setAuthHeader(instance);
      const response = await instance.get('/health/kriya');
      return { success: true, data: response.data.entries };
    } catch (error) {
      console.error('Get kriya entries error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to get kriya entries' 
      };
    }
  },

  // Get kriya streak
  getStreak: async () => {
    try {
      const instance = await getAxiosInstance();
      await setAuthHeader(instance);
      const response = await instance.get('/health/streak/kriya');
      return { success: true, data: response.data.streak };
    } catch (error) {
      console.error('Get kriya streak error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to get kriya streak' 
      };
    }
  }
};

// Typing Practice Services
export const typingService = {
  // Add/Update typing entry
  updateEntry: async (date, completed) => {
    try {
      const instance = await getAxiosInstance();
      await setAuthHeader(instance);
      const response = await instance.post('/health/typing', {
        date,
        completed
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Update typing entry error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to update typing entry' 
      };
    }
  },

  // Get typing entries
  getEntries: async () => {
    try {
      const instance = await getAxiosInstance();
      await setAuthHeader(instance);
      const response = await instance.get('/health/typing');
      return { success: true, data: response.data.entries };
    } catch (error) {
      console.error('Get typing entries error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to get typing entries' 
      };
    }
  },

  // Get typing streak
  getStreak: async () => {
    try {
      const instance = await getAxiosInstance();
      await setAuthHeader(instance);
      const response = await instance.get('/health/streak/typing');
      return { success: true, data: response.data.streak };
    } catch (error) {
      console.error('Get typing streak error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to get typing streak' 
      };
    }
  }
};