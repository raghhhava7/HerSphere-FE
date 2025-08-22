import React, { useContext } from 'react';
import { AnalyticsContext } from '../context/AnalyticsContext';

/**
 * Custom hook to consume analytics context
 * Provides access to analytics data and actions
 */
export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  
  if (!context) {
    throw new Error('useAnalytics must be used within an AnalyticsProvider');
  }
  
  return context;
};

/**
 * Custom hook specifically for health analytics
 * Provides health-specific data and actions with auto-fetch
 */
export const useHealthAnalytics = (autoFetch = true) => {
  const {
    healthAnalytics,
    loading,
    error,
    fetchHealthAnalytics,
    filters,
    updateFilters,
  } = useAnalytics();

  // Auto-fetch health analytics on mount if enabled and no data exists
  React.useEffect(() => {
    if (autoFetch && !healthAnalytics && !loading.health) {
      fetchHealthAnalytics();
    }
  }, [autoFetch, healthAnalytics, loading.health, fetchHealthAnalytics]);

  return {
    data: healthAnalytics,
    loading: loading.health,
    error: error.health,
    refetch: fetchHealthAnalytics,
    filters: filters,
    updateFilters,
  };
};

/**
 * Custom hook specifically for education analytics
 * Provides education-specific data and actions with auto-fetch
 */
export const useEducationAnalytics = (autoFetch = true) => {
  const {
    educationAnalytics,
    loading,
    error,
    fetchEducationAnalytics,
    filters,
    updateFilters,
  } = useAnalytics();

  // Auto-fetch education analytics on mount if enabled and no data exists
  React.useEffect(() => {
    if (autoFetch && !educationAnalytics && !loading.education) {
      fetchEducationAnalytics();
    }
  }, [autoFetch, educationAnalytics, loading.education, fetchEducationAnalytics]);

  return {
    data: educationAnalytics,
    loading: loading.education,
    error: error.education,
    refetch: fetchEducationAnalytics,
    filters: filters,
    updateFilters,
  };
};

/**
 * Custom hook specifically for insights
 * Provides insights data and actions with auto-fetch
 */
export const useInsights = (autoFetch = true) => {
  const {
    insights,
    loading,
    error,
    fetchInsights,
  } = useAnalytics();

  // Auto-fetch insights on mount if enabled and no data exists
  React.useEffect(() => {
    if (autoFetch && !insights && !loading.insights) {
      fetchInsights();
    }
  }, [autoFetch, insights, loading.insights, fetchInsights]);

  return {
    data: insights,
    loading: loading.insights,
    error: error.insights,
    refetch: fetchInsights,
  };
};

/**
 * Custom hook specifically for goals
 * Provides goals data and actions with auto-fetch
 */
export const useGoals = (autoFetch = true) => {
  const {
    goals,
    loading,
    error,
    fetchGoals,
    createGoal,
    updateGoal,
  } = useAnalytics();

  // Auto-fetch goals on mount if enabled and no data exists
  React.useEffect(() => {
    if (autoFetch && !goals && !loading.goals) {
      fetchGoals();
    }
  }, [autoFetch, goals, loading.goals, fetchGoals]);

  return {
    data: goals,
    loading: loading.goals,
    error: error.goals,
    refetch: fetchGoals,
    createGoal,
    updateGoal,
  };
};

/**
 * Custom hook for analytics export functionality
 */
export const useAnalyticsExport = () => {
  const {
    loading,
    error,
    exportAnalytics,
  } = useAnalytics();

  return {
    loading: loading.export,
    error: error.export,
    exportData: exportAnalytics,
  };
};