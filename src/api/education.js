import axios from 'axios';
import { API } from '../utils/constants';

/**
 * Get all subjects with their units
 * @returns {Promise} - API response
 */
export const getSubjects = async () => {
  try {
    const response = await axios.get(`${API.BASE_URL}${API.ENDPOINTS.EDUCATION.SUBJECTS}`);
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to fetch subjects' 
    };
  }
};

/**
 * Get all user's tasks
 * @returns {Promise} - API response
 */
export const getTasks = async () => {
  try {
    const response = await axios.get(`${API.BASE_URL}${API.ENDPOINTS.EDUCATION.TASKS}`);
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to fetch tasks' 
    };
  }
};