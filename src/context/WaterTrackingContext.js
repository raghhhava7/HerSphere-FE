import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { waterService } from '../services/healthService';
import { useAuth } from '../hooks/useAuth';

const WaterTrackingContext = createContext();

const WATER_STORAGE_KEY = 'water_tracking_data';

export const useWaterTracking = () => {
  const context = useContext(WaterTrackingContext);
  if (!context) {
    throw new Error('useWaterTracking must be used within a WaterTrackingProvider');
  }
  return context;
};

export const WaterTrackingProvider = ({ children }) => {
  const { user } = useAuth();
  const [currentIntake, setCurrentIntake] = useState(0);
  const [lastResetDate, setLastResetDate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dailyGoal] = useState(4000); // 4L daily goal

  // Get user-specific storage key
  const getUserStorageKey = () => {
    return user?.id ? `${WATER_STORAGE_KEY}_${user.id}` : WATER_STORAGE_KEY;
  };

  // Get today's date in YYYY-MM-DD format
  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  // Check if we need to reset for a new day
  const shouldResetForNewDay = (lastDate) => {
    const today = getTodayDate();
    return lastDate !== today;
  };

  // Load water data from local storage and sync with backend
  const loadWaterData = async () => {
    try {
      setLoading(true);
      
      // First, try to load from local storage for immediate display
      const userStorageKey = getUserStorageKey();
      const storedData = await AsyncStorage.getItem(userStorageKey);
      if (storedData) {
        const { intake, date } = JSON.parse(storedData);
        
        // Check if we need to reset for a new day
        if (shouldResetForNewDay(date)) {
          // New day - reset to 0
          setCurrentIntake(0);
          setLastResetDate(getTodayDate());
          await saveWaterDataLocally(0, getTodayDate());
        } else {
          // Same day - use stored data
          setCurrentIntake(intake);
          setLastResetDate(date);
        }
      } else {
        // No stored data - start fresh
        setCurrentIntake(0);
        setLastResetDate(getTodayDate());
      }

      // Then sync with backend to get the most up-to-date data
      await syncWithBackend();
      
    } catch (error) {
      console.error('Error loading water data:', error);
      // Fallback to 0 if there's an error
      setCurrentIntake(0);
      setLastResetDate(getTodayDate());
    } finally {
      setLoading(false);
    }
  };

  // Sync with backend database
  const syncWithBackend = async () => {
    try {
      const result = await waterService.getEntries();
      if (result.success) {
        const today = getTodayDate();
        const todayEntry = result.data.find(entry => entry.date === today);
        
        if (todayEntry) {
          const backendIntake = todayEntry.amount_ml;
          setCurrentIntake(backendIntake);
          setLastResetDate(today);
          await saveWaterDataLocally(backendIntake, today);
        } else {
          // No entry for today in backend - keep local data or reset to 0
          const today = getTodayDate();
          if (shouldResetForNewDay(lastResetDate)) {
            setCurrentIntake(0);
            setLastResetDate(today);
            await saveWaterDataLocally(0, today);
          }
        }
      }
    } catch (error) {
      console.error('Error syncing with backend:', error);
      // Don't throw error - just log it and continue with local data
    }
  };

  // Save water data to local storage
  const saveWaterDataLocally = async (intake, date) => {
    try {
      const dataToStore = {
        intake,
        date,
        timestamp: new Date().toISOString()
      };
      const userStorageKey = getUserStorageKey();
      await AsyncStorage.setItem(userStorageKey, JSON.stringify(dataToStore));
    } catch (error) {
      console.error('Error saving water data locally:', error);
    }
  };

  // Add water intake
  const addWaterIntake = async (amount) => {
    try {
      const today = getTodayDate();
      
      // Check if we need to reset for a new day before adding
      let baseIntake = currentIntake;
      if (shouldResetForNewDay(lastResetDate)) {
        baseIntake = 0;
        setLastResetDate(today);
      }
      
      const newIntake = baseIntake + amount;
      
      // Update local state immediately for better UX
      setCurrentIntake(newIntake);
      
      // Save to local storage immediately
      await saveWaterDataLocally(newIntake, today);
      
      // Save to backend database
      const result = await waterService.updateIntake(today, newIntake);
      
      if (result.success) {
        return { success: true, newIntake };
      } else {
        // If backend fails, revert local state
        setCurrentIntake(baseIntake);
        await saveWaterDataLocally(baseIntake, today);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error('Error adding water intake:', error);
      return { success: false, error: 'Failed to add water intake' };
    }
  };

  // Reset water intake (for testing or manual reset)
  const resetWaterIntake = async () => {
    try {
      const today = getTodayDate();
      setCurrentIntake(0);
      setLastResetDate(today);
      await saveWaterDataLocally(0, today);
      
      // Also update backend
      await waterService.updateIntake(today, 0);
    } catch (error) {
      console.error('Error resetting water intake:', error);
    }
  };

  // Initialize data when provider mounts
  useEffect(() => {
    if (user?.id) {
      loadWaterData();
    }
  }, []);

  // Reload data when user changes (for user switching)
  useEffect(() => {
    if (user?.id) {
      console.log('User changed, reloading water data for user:', user.id);
      // Only reload if we don't already have data for today
      // This prevents unnecessary resets during login/logout
      const today = getTodayDate();
      if (!lastResetDate || shouldResetForNewDay(lastResetDate)) {
        loadWaterData();
      } else {
        // User is the same and it's the same day, just sync with backend
        syncWithBackend();
      }
    } else {
      // No user, reset to defaults
      setCurrentIntake(0);
      setLastResetDate(null);
      setLoading(false);
    }
  }, [user?.id]);

  // Check for day reset every time the app becomes active
  useEffect(() => {
    const checkForDayReset = () => {
      if (lastResetDate && shouldResetForNewDay(lastResetDate)) {
        loadWaterData(); // This will handle the reset
      }
    };

    // Check immediately
    checkForDayReset();

    // Set up interval to check every minute
    const interval = setInterval(checkForDayReset, 60000);

    return () => clearInterval(interval);
  }, [lastResetDate]);

  const value = {
    currentIntake,
    dailyGoal,
    loading,
    lastResetDate,
    addWaterIntake,
    resetWaterIntake,
    refreshData: loadWaterData,
    progress: Math.min(currentIntake / dailyGoal, 1),
    remainingWater: Math.max(dailyGoal - currentIntake, 0),
    isGoalAchieved: currentIntake >= dailyGoal
  };

  return (
    <WaterTrackingContext.Provider value={value}>
      {children}
    </WaterTrackingContext.Provider>
  );
};