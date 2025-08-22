import axios from 'axios';
import { API } from '../utils/constants';

/**
 * Get health analytics data
 * @param {string} timeRange - Time range (7d, 30d, 90d, 1y)
 * @param {string[]} metrics - Array of metrics to include
 * @returns {Promise} - API response with health analytics
 */
export const getHealthAnalytics = async (timeRange = '30d', metrics = []) => {
  try {
    const params = new URLSearchParams();
    params.append('timeRange', timeRange);
    if (metrics.length > 0) {
      params.append('metrics', metrics.join(','));
    }

    const response = await axios.get(
      `${API.BASE_URL}${API.ENDPOINTS.ANALYTICS.HEALTH}?${params.toString()}`
    );
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to fetch health analytics' 
    };
  }
};

/**
 * Get education analytics data
 * @param {string} timeRange - Time range (7d, 30d, 90d, 1y)
 * @param {string[]} subjects - Array of subject IDs to include
 * @returns {Promise} - API response with education analytics
 */
export const getEducationAnalytics = async (timeRange = '30d', subjects = []) => {
  try {
    const params = new URLSearchParams();
    params.append('timeRange', timeRange);
    if (subjects.length > 0) {
      params.append('subjects', subjects.join(','));
    }

    const response = await axios.get(
      `${API.BASE_URL}${API.ENDPOINTS.ANALYTICS.EDUCATION}?${params.toString()}`
    );
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to fetch education analytics' 
    };
  }
};

/**
 * Get personalized insights
 * @returns {Promise} - API response with insights and recommendations
 */
export const getPersonalizedInsights = async () => {
  try {
    const response = await axios.get(
      `${API.BASE_URL}${API.ENDPOINTS.ANALYTICS.INSIGHTS}`
    );
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to fetch insights' 
    };
  }
};

/**
 * Get goal tracking data
 * @returns {Promise} - API response with goal progress
 */
export const getGoalProgress = async () => {
  try {
    const response = await axios.get(
      `${API.BASE_URL}${API.ENDPOINTS.ANALYTICS.GOALS}`
    );
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to fetch goal progress' 
    };
  }
};

/**
 * Create a new goal
 * @param {Object} goalData - Goal data (type, metric, target, etc.)
 * @returns {Promise} - API response
 */
export const createGoal = async (goalData) => {
  try {
    const response = await axios.post(
      `${API.BASE_URL}${API.ENDPOINTS.ANALYTICS.GOALS}`,
      goalData
    );
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to create goal' 
    };
  }
};

/**
 * Update an existing goal
 * @param {string} goalId - Goal ID
 * @param {Object} goalData - Updated goal data
 * @returns {Promise} - API response
 */
export const updateGoal = async (goalId, goalData) => {
  try {
    const response = await axios.put(
      `${API.BASE_URL}${API.ENDPOINTS.ANALYTICS.GOALS}/${goalId}`,
      goalData
    );
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to update goal' 
    };
  }
};

/**
 * Check for goal achievements
 * @returns {Promise} - API response with achieved goals
 */
export const checkGoalAchievements = async () => {
  try {
    const response = await axios.post(
      `${API.BASE_URL}${API.ENDPOINTS.ANALYTICS.GOALS}/check-achievements`
    );
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to check goal achievements' 
    };
  }
};

/**
 * Get goal streak data
 * @param {string} metric - Metric name
 * @param {string} type - Goal type
 * @returns {Promise} - API response with streak data
 */
export const getGoalStreaks = async (metric, type) => {
  try {
    const params = new URLSearchParams();
    params.append('metric', metric);
    params.append('type', type);

    const response = await axios.get(
      `${API.BASE_URL}${API.ENDPOINTS.ANALYTICS.GOALS}/streaks?${params.toString()}`
    );
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to fetch goal streaks' 
    };
  }
};

/**
 * Get goal completion statistics
 * @returns {Promise} - API response with completion stats
 */
export const getGoalCompletionStats = async () => {
  try {
    const response = await axios.get(
      `${API.BASE_URL}${API.ENDPOINTS.ANALYTICS.GOALS}/completion-stats`
    );
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to fetch goal completion statistics' 
    };
  }
};

/**
 * Set goal reminder
 * @param {string} goalId - Goal ID
 * @param {Object} reminderSettings - Reminder configuration
 * @returns {Promise} - API response
 */
export const setGoalReminder = async (goalId, reminderSettings) => {
  try {
    const response = await axios.post(
      `${API.BASE_URL}${API.ENDPOINTS.ANALYTICS.GOALS}/${goalId}/reminders`,
      reminderSettings
    );
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to set goal reminder' 
    };
  }
};

/**
 * Export analytics data
 * @param {string} format - Export format (pdf, csv)
 * @param {string} timeRange - Time range for export
 * @param {string[]} sections - Sections to include in export
 * @returns {Promise} - API response with export data/URL
 */
export const exportAnalytics = async (format = 'pdf', timeRange = '90d', sections = []) => {
  try {
    const params = new URLSearchParams();
    params.append('format', format);
    params.append('timeRange', timeRange);
    if (sections.length > 0) {
      params.append('sections', sections.join(','));
    }

    const response = await axios.get(
      `${API.BASE_URL}${API.ENDPOINTS.ANALYTICS.EXPORT}?${params.toString()}`,
      { responseType: format === 'pdf' ? 'blob' : 'json' }
    );
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.error || 'Failed to export analytics' 
    };
  }
};