import React, { createContext, useState, useEffect, useCallback } from 'react';
import { analyticsApi } from '../api';

// Create the context
export const AnalyticsContext = createContext();

// Cache duration in milliseconds (1 hour)
const CACHE_DURATION = 60 * 60 * 1000;

// Initial state
const initialState = {
  healthAnalytics: null,
  educationAnalytics: null,
  insights: null,
  goals: null,
  loading: {
    health: false,
    education: false,
    insights: false,
    goals: false,
    export: false,
  },
  error: {
    health: null,
    education: null,
    insights: null,
    goals: null,
    export: null,
  },
  lastFetched: {
    health: null,
    education: null,
    insights: null,
    goals: null,
  },
  filters: {
    timeRange: '30d',
    healthMetrics: [],
    educationSubjects: [],
  },
};

export const AnalyticsProvider = ({ children }) => {
  const [state, setState] = useState(initialState);

  // Helper function to update specific parts of state
  const updateState = useCallback((updates) => {
    setState(prevState => ({
      ...prevState,
      ...updates,
    }));
  }, []);

  // Helper function to set loading state
  const setLoading = useCallback((section, isLoading) => {
    setState(prevState => ({
      ...prevState,
      loading: {
        ...prevState.loading,
        [section]: isLoading,
      },
    }));
  }, []);

  // Helper function to set error state
  const setError = useCallback((section, error) => {
    setState(prevState => ({
      ...prevState,
      error: {
        ...prevState.error,
        [section]: error,
      },
    }));
  }, []);

  // Check if data needs to be refreshed based on cache duration
  const needsRefresh = useCallback((section) => {
    const lastFetched = state.lastFetched[section];
    if (!lastFetched) return true;
    return Date.now() - lastFetched > CACHE_DURATION;
  }, [state.lastFetched]);

  // Fetch health analytics data
  const fetchHealthAnalytics = useCallback(async (timeRange = null, metrics = null, forceRefresh = false) => {
    const currentTimeRange = timeRange || state.filters.timeRange;
    const currentMetrics = metrics || state.filters.healthMetrics;
    
    if (!forceRefresh && !needsRefresh('health') && state.healthAnalytics) {
      return { success: true, data: state.healthAnalytics };
    }

    try {
      setLoading('health', true);
      setError('health', null);

      const result = await analyticsApi.getHealthAnalytics(currentTimeRange, currentMetrics);
      
      if (result.success) {
        updateState({
          healthAnalytics: result.data,
          lastFetched: {
            ...state.lastFetched,
            health: Date.now(),
          },
        });
      } else {
        setError('health', result.error);
      }
      
      return result;
    } catch (error) {
      const errorMessage = 'Failed to fetch health analytics';
      setError('health', errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading('health', false);
    }
  }, [state.filters.timeRange, state.filters.healthMetrics, needsRefresh, state.healthAnalytics, state.lastFetched, setLoading, setError, updateState]);

  // Fetch education analytics data
  const fetchEducationAnalytics = useCallback(async (timeRange = null, subjects = null, forceRefresh = false) => {
    const currentTimeRange = timeRange || state.filters.timeRange;
    const currentSubjects = subjects || state.filters.educationSubjects;
    
    if (!forceRefresh && !needsRefresh('education') && state.educationAnalytics) {
      return { success: true, data: state.educationAnalytics };
    }

    try {
      setLoading('education', true);
      setError('education', null);

      const result = await analyticsApi.getEducationAnalytics(currentTimeRange, currentSubjects);
      
      if (result.success) {
        updateState({
          educationAnalytics: result.data,
          lastFetched: {
            ...state.lastFetched,
            education: Date.now(),
          },
        });
      } else {
        setError('education', result.error);
      }
      
      return result;
    } catch (error) {
      const errorMessage = 'Failed to fetch education analytics';
      setError('education', errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading('education', false);
    }
  }, [state.filters.timeRange, state.filters.educationSubjects, needsRefresh, state.educationAnalytics, state.lastFetched, setLoading, setError, updateState]);

  // Fetch insights data
  const fetchInsights = useCallback(async (forceRefresh = false) => {
    if (!forceRefresh && !needsRefresh('insights') && state.insights) {
      return { success: true, data: state.insights };
    }

    try {
      setLoading('insights', true);
      setError('insights', null);

      const result = await analyticsApi.getPersonalizedInsights();
      
      if (result.success) {
        updateState({
          insights: result.data,
          lastFetched: {
            ...state.lastFetched,
            insights: Date.now(),
          },
        });
      } else {
        setError('insights', result.error);
      }
      
      return result;
    } catch (error) {
      const errorMessage = 'Failed to fetch insights';
      setError('insights', errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading('insights', false);
    }
  }, [needsRefresh, state.insights, state.lastFetched, setLoading, setError, updateState]);

  // Fetch goals data
  const fetchGoals = useCallback(async (forceRefresh = false) => {
    if (!forceRefresh && !needsRefresh('goals') && state.goals) {
      return { success: true, data: state.goals };
    }

    try {
      setLoading('goals', true);
      setError('goals', null);

      const result = await analyticsApi.getGoalProgress();
      
      if (result.success) {
        updateState({
          goals: result.data,
          lastFetched: {
            ...state.lastFetched,
            goals: Date.now(),
          },
        });
      } else {
        setError('goals', result.error);
      }
      
      return result;
    } catch (error) {
      const errorMessage = 'Failed to fetch goals';
      setError('goals', errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading('goals', false);
    }
  }, [needsRefresh, state.goals, state.lastFetched, setLoading, setError, updateState]);

  // Create a new goal
  const createGoal = useCallback(async (goalData) => {
    try {
      setLoading('goals', true);
      setError('goals', null);

      const result = await analyticsApi.createGoal(goalData);
      
      if (result.success) {
        // Refresh goals data after creating a new goal
        await fetchGoals(true);
      } else {
        setError('goals', result.error);
      }
      
      return result;
    } catch (error) {
      const errorMessage = 'Failed to create goal';
      setError('goals', errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading('goals', false);
    }
  }, [fetchGoals, setLoading, setError]);

  // Update an existing goal
  const updateGoal = useCallback(async (goalId, goalData) => {
    try {
      setLoading('goals', true);
      setError('goals', null);

      const result = await analyticsApi.updateGoal(goalId, goalData);
      
      if (result.success) {
        // Refresh goals data after updating
        await fetchGoals(true);
      } else {
        setError('goals', result.error);
      }
      
      return result;
    } catch (error) {
      const errorMessage = 'Failed to update goal';
      setError('goals', errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading('goals', false);
    }
  }, [fetchGoals, setLoading, setError]);

  // Check for goal achievements
  const checkGoalAchievements = useCallback(async () => {
    try {
      const result = await analyticsApi.checkGoalAchievements();
      return result;
    } catch (error) {
      return { success: false, error: 'Failed to check goal achievements' };
    }
  }, []);

  // Get goal streaks
  const getGoalStreaks = useCallback(async (metric, type) => {
    try {
      const result = await analyticsApi.getGoalStreaks(metric, type);
      return result;
    } catch (error) {
      return { success: false, error: 'Failed to fetch goal streaks' };
    }
  }, []);

  // Get goal completion statistics
  const getGoalCompletionStats = useCallback(async () => {
    try {
      const result = await analyticsApi.getGoalCompletionStats();
      return result;
    } catch (error) {
      return { success: false, error: 'Failed to fetch goal completion statistics' };
    }
  }, []);

  // Set goal reminder
  const setGoalReminder = useCallback(async (goalId, reminderSettings) => {
    try {
      const result = await analyticsApi.setGoalReminder(goalId, reminderSettings);
      return result;
    } catch (error) {
      return { success: false, error: 'Failed to set goal reminder' };
    }
  }, []);

  // Export analytics data
  const exportAnalytics = useCallback(async (format = 'pdf', timeRange = '90d', sections = []) => {
    try {
      setLoading('export', true);
      setError('export', null);

      const result = await analyticsApi.exportAnalytics(format, timeRange, sections);
      
      if (!result.success) {
        setError('export', result.error);
      }
      
      return result;
    } catch (error) {
      const errorMessage = 'Failed to export analytics';
      setError('export', errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading('export', false);
    }
  }, [setLoading, setError]);

  // Update filters
  const updateFilters = useCallback((newFilters) => {
    updateState({
      filters: {
        ...state.filters,
        ...newFilters,
      },
    });
  }, [state.filters, updateState]);

  // Refresh all data
  const refreshAllData = useCallback(async () => {
    const promises = [
      fetchHealthAnalytics(null, null, true),
      fetchEducationAnalytics(null, null, true),
      fetchInsights(true),
      fetchGoals(true),
    ];

    try {
      await Promise.all(promises);
    } catch (error) {
      console.error('Error refreshing analytics data:', error);
    }
  }, [fetchHealthAnalytics, fetchEducationAnalytics, fetchInsights, fetchGoals]);

  // Clear all cached data
  const clearCache = useCallback(() => {
    setState(initialState);
  }, []);

  // Auto-fetch data when filters change
  useEffect(() => {
    // Only auto-fetch if we have cached data that might be outdated
    if (state.healthAnalytics && needsRefresh('health')) {
      fetchHealthAnalytics();
    }
    if (state.educationAnalytics && needsRefresh('education')) {
      fetchEducationAnalytics();
    }
  }, [state.filters.timeRange, state.filters.healthMetrics, state.filters.educationSubjects]);

  const contextValue = {
    // State
    healthAnalytics: state.healthAnalytics,
    educationAnalytics: state.educationAnalytics,
    insights: state.insights,
    goals: state.goals,
    loading: state.loading,
    error: state.error,
    filters: state.filters,
    
    // Actions
    fetchHealthAnalytics,
    fetchEducationAnalytics,
    fetchInsights,
    fetchGoals,
    createGoal,
    updateGoal,
    checkGoalAchievements,
    getGoalStreaks,
    getGoalCompletionStats,
    setGoalReminder,
    exportAnalytics,
    updateFilters,
    refreshAllData,
    clearCache,
    
    // Utilities
    needsRefresh,
  };

  return (
    <AnalyticsContext.Provider value={contextValue}>
      {children}
    </AnalyticsContext.Provider>
  );
};