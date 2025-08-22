import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Surface, SegmentedButtons } from 'react-native-paper';
import { useInsights } from '../../hooks/useAnalytics';
import { colors, commonStyles } from '../../utils/theme';
import InsightsPanel from './InsightsPanel';
import MilestoneAchievementPanel from './MilestoneAchievementPanel';

const InsightsTab = () => {
  const { data, loading, error, refetch } = useInsights();
  const [activeTab, setActiveTab] = useState('insights');
  const [newAchievement, setNewAchievement] = useState(null);

  // Sample insights data for demonstration (until backend is fully implemented)
  const sampleInsights = [
    {
      id: 1,
      type: 'achievement',
      title: 'Water Intake Goal Achieved!',
      description: 'You\'ve consistently met your daily water intake goal for 7 days straight.',
      priority: 'high',
      actionable: true,
      action: 'Set a new challenge',
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      type: 'recommendation',
      title: 'Optimize Study Schedule',
      description: 'Your productivity peaks between 9-11 AM. Consider scheduling difficult subjects during this time.',
      priority: 'medium',
      actionable: true,
      action: 'Adjust schedule',
      createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    },
    {
      id: 3,
      type: 'pattern',
      title: 'Exercise Pattern Detected',
      description: 'You tend to skip workouts on Wednesdays. Setting a reminder might help maintain consistency.',
      priority: 'medium',
      actionable: true,
      action: 'Set reminder',
      createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
    },
    {
      id: 4,
      type: 'milestone',
      title: 'Study Streak Milestone',
      description: 'Congratulations! You\'ve maintained a 15-day study streak across all subjects.',
      priority: 'high',
      actionable: false,
      createdAt: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
    },
    {
      id: 5,
      type: 'warning',
      title: 'Chemistry Progress Alert',
      description: 'Your Chemistry completion rate has dropped to 78%. Consider allocating more time to this subject.',
      priority: 'high',
      actionable: true,
      action: 'Review schedule',
      createdAt: new Date(Date.now() - 345600000).toISOString(), // 4 days ago
    },
    {
      id: 6,
      type: 'celebration',
      title: 'Monthly Goal Completed!',
      description: 'Amazing! You\'ve completed all your monthly health and study goals.',
      priority: 'high',
      actionable: false,
      createdAt: new Date(Date.now() - 432000000).toISOString(), // 5 days ago
    },
    {
      id: 7,
      type: 'trend',
      title: 'Positive Health Trend',
      description: 'Your overall health metrics have improved by 15% this month. Keep up the great work!',
      priority: 'medium',
      actionable: true,
      action: 'View details',
      createdAt: new Date(Date.now() - 518400000).toISOString(), // 6 days ago
    },
    {
      id: 8,
      type: 'reminder',
      title: 'Typing Practice Reminder',
      description: 'You haven\'t practiced typing in 3 days. Regular practice helps maintain your speed.',
      priority: 'low',
      actionable: true,
      action: 'Start practice',
      createdAt: new Date(Date.now() - 604800000).toISOString(), // 7 days ago
    },
  ];

  // Sample milestones data
  const sampleMilestones = [
    {
      id: 1,
      title: 'Complete 100 Study Hours',
      description: 'Reach 100 total study hours across all subjects',
      type: 'education',
      category: 'Study Progress',
      status: 'in_progress',
      progress: 75,
      current: 75,
      target: 100,
      unit: 'hours',
      targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
      reward: 'Unlock advanced study analytics',
      subMilestones: [
        { title: 'Complete 25 hours', completed: true },
        { title: 'Complete 50 hours', completed: true },
        { title: 'Complete 75 hours', completed: true },
        { title: 'Complete 100 hours', completed: false },
      ]
    },
    {
      id: 2,
      title: '30-Day Water Intake Streak',
      description: 'Maintain daily water intake goal for 30 consecutive days',
      type: 'health',
      category: 'Health Consistency',
      status: 'in_progress',
      progress: 60,
      current: 18,
      target: 30,
      unit: 'days',
      targetDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(), // 12 days from now
      reward: 'Hydration master badge',
      subMilestones: [
        { title: '7-day streak', completed: true },
        { title: '14-day streak', completed: true },
        { title: '21-day streak', completed: false },
        { title: '30-day streak', completed: false },
      ]
    },
    {
      id: 3,
      title: 'Master Chemistry Subject',
      description: 'Complete all chemistry units with 90%+ accuracy',
      type: 'education',
      category: 'Subject Mastery',
      status: 'upcoming',
      progress: 25,
      current: 2,
      target: 8,
      unit: 'units',
      targetDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(), // 60 days from now
      reward: 'Chemistry expert certification',
    },
  ];

  // Sample achievements data
  const sampleAchievements = [
    {
      id: 1,
      title: 'First Week Complete',
      description: 'Successfully completed your first week of consistent tracking',
      type: 'milestone',
      category: 'consistency',
      level: 'bronze',
      points: 100,
      unlockedAt: new Date().toISOString(),
      shareable: true,
    },
    {
      id: 2,
      title: 'Water Warrior',
      description: 'Maintained daily water intake for 7 consecutive days',
      type: 'streak',
      category: 'health',
      level: 'silver',
      points: 250,
      unlockedAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      shareable: true,
    },
    {
      id: 3,
      title: 'Study Champion',
      description: 'Completed 50 hours of focused study time',
      type: 'goal_completed',
      category: 'education',
      level: 'gold',
      points: 500,
      unlockedAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
      reward: 'Advanced analytics unlocked',
      shareable: true,
    },
    {
      id: 4,
      title: 'Perfect Week',
      description: 'Achieved all daily goals for an entire week',
      type: 'perfect_week',
      category: 'milestones',
      level: 'platinum',
      points: 1000,
      unlockedAt: new Date(Date.now() - 604800000).toISOString(), // 7 days ago
      reward: 'Platinum status badge',
      shareable: true,
    },
    {
      id: 5,
      title: 'Early Bird',
      description: 'Completed morning study sessions for 5 consecutive days',
      type: 'consistency',
      category: 'education',
      level: 'bronze',
      points: 150,
      unlockedAt: new Date(Date.now() - 1209600000).toISOString(), // 14 days ago
      shareable: false,
    },
  ];

  const tabOptions = [
    { value: 'insights', label: 'Insights' },
    { value: 'milestones', label: 'Milestones' }
  ];

  const handleActionPress = (insight) => {
    // Handle different types of actions based on insight type and action
    console.log(`Action: ${insight.action} for insight ${insight.id}`);
    
    // Simulate showing achievement for certain actions
    if (insight.action === 'Set a new challenge') {
      setNewAchievement({
        id: Date.now(),
        title: 'Goal Setter',
        description: 'Created a new personal challenge to push your limits!',
        type: 'goal_completed',
        level: 'bronze',
        points: 50,
        shareable: true,
      });
    }
  };

  const handleMilestonePress = (milestone) => {
    console.log('Milestone pressed:', milestone.id);
    // Navigate to milestone details or show progress modal
  };

  const handleAchievementPress = (achievement) => {
    console.log('Achievement pressed:', achievement.id);
    // Show achievement details or share options
  };

  // Use real data if available, otherwise fall back to sample data
  const insightsData = data?.insights || sampleInsights;

  return (
    <View style={styles.container}>
      {/* Tab Navigation */}
      <Surface style={styles.tabContainer}>
        <SegmentedButtons
          value={activeTab}
          onValueChange={setActiveTab}
          buttons={tabOptions}
          style={styles.segmentedButtons}
        />
      </Surface>

      {/* Content */}
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {activeTab === 'insights' && (
          <InsightsPanel
            insights={insightsData}
            loading={loading}
            error={error}
            onActionPress={handleActionPress}
            onRefresh={refetch}
            showFilters={true}
            showSorting={true}
            compact={false}
          />
        )}

        {activeTab === 'milestones' && (
          <MilestoneAchievementPanel
            milestones={sampleMilestones}
            achievements={sampleAchievements}
            newAchievement={newAchievement}
            onDismissAchievement={() => setNewAchievement(null)}
            onMilestonePress={handleMilestonePress}
            onAchievementPress={handleAchievementPress}
            compact={false}
            showTabs={true}
          />
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabContainer: {
    margin: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  segmentedButtons: {
    backgroundColor: colors.surfaceVariant,
  },
  scrollContainer: {
    flex: 1,
  },
});

export default InsightsTab;