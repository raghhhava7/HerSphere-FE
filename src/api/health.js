import axios from 'axios';
import { API } from '../utils/constants';

/**
 * Add water intake tracking
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {number} amount_ml - Amount of water in milliliters
 * @returns {Promise} - API response
 */
export const addWaterIntake = async (date, amount_ml) => {
  try {
    const response = await axios.post(`${API.BASE_URL}${API.ENDPOINTS.HEALTH.WATER}`, {
      date,
      amount_ml,
    });
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to add water intake' 
    };
  }
};

/**
 * Add period tracking entry
 * @param {string} pain_start_date - Date in YYYY-MM-DD format
 * @param {string} notes - Optional notes
 * @returns {Promise} - API response
 */
export const addPeriodTracking = async (pain_start_date, notes = '') => {
  try {
    const response = await axios.post(`${API.BASE_URL}${API.ENDPOINTS.HEALTH.PERIOD}`, {
      pain_start_date,
      notes,
    });
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to add period tracking' 
    };
  }
};