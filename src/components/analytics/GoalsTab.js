import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Surface, FAB, Modal, Portal, SegmentedButtons } from 'react-native-paper';
import { useAnalytics } from '../../hooks/useAnalytics';
import GoalList from './GoalList';
import GoalCreationForm from './GoalCreationForm';
import GoalProgressVisualization from './GoalProgressVisualization';
import GoalAchievementCelebration from './GoalAchievementCelebration';
import GoalStreakDisplay from './GoalStreakDisplay';
import GoalCompletionRateChart from './GoalCompletionRateChart';
import GoalMotivationPanel from './GoalMotivationPanel';
import { colors, commonStyles } from '../../utils/theme';

const GoalsTab = () => {
  const { 
    goals, 
    loading, 
    error, 
    fetchGoals, 
    createGoal, 
    updateGoal 
  } = useAnalytics();
  
  const [activeView, setActiveView] = useState('list');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [achievedGoal, setAchievedGoal] = useState(null);
  const [completionStats, setCompletionStats] = useState({});

  // Sample goals data for demonstration (replace with real data when available)
  const sampleGoals = [
    {
      id: 1,
      title: 'Daily Water Intake',
      description: 'Drink at least 2L of water daily',
      type: 'health',
      metric: 'water_intake',
      target: 2000,
      current: 1700,
      progress: 0.85,
      streak: 7,
      status: 'active',
      deadline: '2025-08-31',
    },
    {
      id: 2,
      title: 'Study Hours Goal',
      description: 'Study for 5 hours daily',
      type: 'education',
      metric: 'study_hours',
      target: 5,
      current: 3.5,
      progress: 0.7,
      streak: 12,
      status: 'active',
      deadline: '2025-08-31',
    },
    {
      id: 3,
      title: 'Exercise Consistency',
      description: 'Exercise at least 4 times per week',
      type: 'health',
      metric: 'exercise_sessions',
      target: 4,
      current: 3,
      progress: 0.75,
      streak: 3,
      status: 'active',
      deadline: '2025-08-31',
    },
    {
      id: 4,
      title: 'Math Mastery',
      description: 'Complete 90% of Math units',
      type: 'education',
      metric: 'completion_rate',
      target: 90,
      current: 85,
      progress: 0.94,
      streak: 0,
      status: 'completed',
      deadline: '2025-09-15',
    },
  ];

  // Sample progress history for visualization
  const sampleProgressHistory = [
    { date: '2025-08-01', progress: 0.6, goalId: 1 },
    { date: '2025-08-02', progress: 0.65, goalId: 1 },
    { date: '2025-08-03', progress: 0.7, goalId: 1 },
    { date: '2025-08-04', progress: 0.75, goalId: 1 },
    { date: '2025-08-05', progress: 0.8, goalId: 1 },
  ];

  // Use real goals data when available, fallback to sample data
  const displayGoals = goals && goals.length > 0 ? goals : sampleGoals;

  // Sample completion stats for demonstration
  const sampleCompletionStats = {
    overall: {
      totalGoals: 4,
      completedGoals: 1,
      completionRate: 25
    },
    byType: {
      health: { total: 2, completed: 0, completionRate: 0 },
      education: { total: 2, completed: 1, completionRate: 50 }
    },
    recentAchievements: [
      {
        id: 1,
        metric: 'completion_rate',
        achieved_at: '2025-08-15T10:30:00Z'
      }
    ],
    averageTimeToCompletion: 21
  };

  useEffect(() => {
    // Fetch goals when component mounts
    fetchGoals();
    // Fetch completion stats
    fetchCompletionStats();
  }, []);

  const fetchCompletionStats = async () => {
    try {
      // In real implementation, this would call the analytics API
      // For now, use sample data
      setCompletionStats(sampleCompletionStats);
    } catch (error) {
      console.error('Error fetching completion stats:', error);
    }
  };

  const handleCreateGoal = async (goalData) => {
    try {
      const result = await createGoal(goalData);
      if (result.success) {
        setShowCreateModal(false);
        // Refresh goals list
        fetchGoals(true);
      } else {
        // Handle error - could show a toast or alert
        console.error('Failed to create goal:', result.error);
      }
    } catch (error) {
      console.error('Error creating goal:', error);
    }
  };

  const handleEditGoal = (goal) => {
    setEditingGoal(goal);
    setShowEditModal(true);
  };

  const handleUpdateGoal = async (goalData) => {
    try {
      const result = await updateGoal(editingGoal.id, goalData);
      if (result.success) {
        setShowEditModal(false);
        setEditingGoal(null);
        // Refresh goals list
        fetchGoals(true);
      } else {
        // Handle error
        console.error('Failed to update goal:', result.error);
      }
    } catch (error) {
      console.error('Error updating goal:', error);
    }
  };

  const handleDeleteGoal = async (goalId) => {
    try {
      // Note: We need to add deleteGoal to the analytics context
      // For now, just refresh the list
      fetchGoals(true);
    } catch (error) {
      console.error('Error deleting goal:', error);
    }
  };

  const handleToggleGoalStatus = async (goalId, newStatus) => {
    try {
      const goal = displayGoals.find(g => g.id === goalId);
      if (goal) {
        await handleUpdateGoal({ ...goal, status: newStatus });
      }
    } catch (error) {
      console.error('Error toggling goal status:', error);
    }
  };

  // Achievement tracking handlers
  const handleGoalAchievement = (goal) => {
    setAchievedGoal(goal);
    setShowCelebration(true);
  };

  const handleShareAchievement = () => {
    // Implement sharing functionality
    console.log('Sharing achievement:', achievedGoal);
    setShowCelebration(false);
  };

  const handleSetNewGoal = () => {
    setShowCelebration(false);
    setShowCreateModal(true);
  };

  const handleViewStreakDetails = (goal) => {
    // Navigate to detailed streak view or show modal
    console.log('Viewing streak details for:', goal);
  };

  const handleMotivateUser = (goal) => {
    // Show motivational message or set reminder
    console.log('Motivating user for goal:', goal);
  };

  const handleSetReminder = (goalId, reminderSettings) => {
    // Implement reminder setting functionality
    console.log('Setting reminder for goal:', goalId, reminderSettings);
  };

  const renderContent = () => {
    switch (activeView) {
      case 'visualization':
        return (
          <GoalProgressVisualization 
            goals={displayGoals}
            progressHistory={sampleProgressHistory}
          />
        );
      case 'streaks':
        return (
          <GoalStreakDisplay
            goals={displayGoals}
            onViewStreakDetails={handleViewStreakDetails}
            onMotivateUser={handleMotivateUser}
            loading={loading.goals}
          />
        );
      case 'analytics':
        return (
          <GoalCompletionRateChart
            completionStats={completionStats}
            goals={displayGoals}
            timeRange="all"
          />
        );
      case 'motivation':
        return (
          <GoalMotivationPanel
            goals={displayGoals}
            onSetReminder={handleSetReminder}
            onUpdateGoal={handleUpdateGoal}
          />
        );
      case 'list':
      default:
        return (
          <GoalList
            goals={displayGoals}
            onEditGoal={handleEditGoal}
            onDeleteGoal={handleDeleteGoal}
            onToggleGoalStatus={handleToggleGoalStatus}
            loading={loading.goals}
          />
        );
    }
  };

  if (error.goals) {
    return (
      <Surface style={styles.errorContainer}>
        <Text variant="bodyMedium" style={styles.errorText}>
          {error.goals}
        </Text>
      </Surface>
    );
  }

  return (
    <View style={styles.container}>
      {/* View Toggle */}
      <Surface style={styles.viewToggleContainer}>
        <SegmentedButtons
          value={activeView}
          onValueChange={setActiveView}
          buttons={[
            { value: 'list', label: 'Goals', icon: 'format-list-bulleted' },
            { value: 'streaks', label: 'Streaks', icon: 'fire' },
            { value: 'analytics', label: 'Analytics', icon: 'chart-pie' },
            { value: 'motivation', label: 'Motivation', icon: 'heart' },
          ]}
          style={styles.segmentedButtons}
        />
      </Surface>

      {/* Content */}
      <View style={styles.content}>
        {renderContent()}
      </View>

      {/* Floating Action Button */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setShowCreateModal(true)}
        label="New Goal"
      />

      {/* Create Goal Modal */}
      <Portal>
        <Modal
          visible={showCreateModal}
          onDismiss={() => setShowCreateModal(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <GoalCreationForm
            onSubmit={handleCreateGoal}
            onCancel={() => setShowCreateModal(false)}
          />
        </Modal>
      </Portal>

      {/* Edit Goal Modal */}
      <Portal>
        <Modal
          visible={showEditModal}
          onDismiss={() => {
            setShowEditModal(false);
            setEditingGoal(null);
          }}
          contentContainerStyle={styles.modalContainer}
        >
          <GoalCreationForm
            initialData={editingGoal}
            onSubmit={handleUpdateGoal}
            onCancel={() => {
              setShowEditModal(false);
              setEditingGoal(null);
            }}
          />
        </Modal>
      </Portal>

      {/* Goal Achievement Celebration */}
      <GoalAchievementCelebration
        visible={showCelebration}
        onDismiss={() => setShowCelebration(false)}
        achievedGoal={achievedGoal}
        onShareAchievement={handleShareAchievement}
        onSetNewGoal={handleSetNewGoal}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorContainer: {
    margin: 16,
    padding: 20,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  errorText: {
    color: colors.error,
    textAlign: 'center',
  },
  viewToggleContainer: {
    margin: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  segmentedButtons: {
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary,
  },
  modalContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    maxHeight: '90%',
  },
});

export default GoalsTab;