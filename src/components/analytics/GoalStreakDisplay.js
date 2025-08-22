import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { 
  Text, 
  Surface, 
  Card, 
  ProgressBar,
  Chip,
  IconButton,
  Button
} from 'react-native-paper';
import { colors, commonStyles } from '../../utils/theme';

const GoalStreakDisplay = ({ 
  goals = [], 
  onViewStreakDetails,
  onMotivateUser,
  loading = false 
}) => {
  const [streakData, setStreakData] = useState({});

  // Calculate streak information for each goal
  useEffect(() => {
    const calculateStreaks = () => {
      const streaks = {};
      
      goals.forEach(goal => {
        if (goal.streak !== undefined) {
          streaks[goal.id] = {
            current: goal.streak || 0,
            longest: goal.longestStreak || goal.streak || 0,
            target: getStreakTarget(goal.type, goal.metric),
            lastAchieved: goal.lastAchievedDate,
            isActive: goal.status === 'active',
            progress: goal.progress || 0
          };
        }
      });
      
      setStreakData(streaks);
    };

    calculateStreaks();
  }, [goals]);

  const getStreakTarget = (type, metric) => {
    // Define streak targets based on goal type and metric
    const targets = {
      health: {
        water_intake: 7,
        exercise_steps: 5,
        kriya_sessions: 21,
        meditation_minutes: 14,
        sleep_hours: 7
      },
      education: {
        study_hours: 10,
        tasks_completed: 5,
        reading_pages: 14,
        completion_rate: 30
      }
    };
    
    return targets[type]?.[metric] || 7; // Default to 7 days
  };

  const getStreakIcon = (streak, target) => {
    if (streak === 0) return '💤';
    if (streak >= target) return '🔥';
    if (streak >= target * 0.7) return '⚡';
    if (streak >= target * 0.5) return '✨';
    return '🌱';
  };

  const getStreakColor = (streak, target) => {
    if (streak === 0) return colors.placeholder;
    if (streak >= target) return colors.success;
    if (streak >= target * 0.7) return colors.warning;
    if (streak >= target * 0.5) return colors.secondary;
    return colors.primary;
  };

  const getStreakMessage = (streak, target, goalTitle) => {
    if (streak === 0) {
      return `Start your ${goalTitle} streak today!`;
    }
    if (streak >= target) {
      return `Amazing! You've built a strong ${goalTitle} habit!`;
    }
    if (streak >= target * 0.7) {
      return `Great progress! Keep going with ${goalTitle}!`;
    }
    return `Building momentum with ${goalTitle}. Keep it up!`;
  };

  const getStreakMilestones = (current, target) => {
    const milestones = [3, 7, 14, 21, 30, 60, 90, 365];
    return milestones.map(milestone => ({
      days: milestone,
      achieved: current >= milestone,
      isTarget: milestone === target,
      label: milestone === 365 ? '1 Year' : `${milestone} Days`
    }));
  };

  const formatLastAchieved = (dateString) => {
    if (!dateString) return 'Never';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  const activeStreaks = goals.filter(goal => 
    goal.status === 'active' && streakData[goal.id]
  );

  const topStreaks = activeStreaks
    .sort((a, b) => (streakData[b.id]?.current || 0) - (streakData[a.id]?.current || 0))
    .slice(0, 3);

  if (loading) {
    return (
      <Surface style={styles.loadingContainer}>
        <Text variant="bodyMedium" style={styles.loadingText}>
          Loading streak data...
        </Text>
      </Surface>
    );
  }

  if (activeStreaks.length === 0) {
    return (
      <Surface style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🔥</Text>
        <Text variant="titleMedium" style={styles.emptyTitle}>
          No Active Streaks
        </Text>
        <Text variant="bodyMedium" style={styles.emptyText}>
          Start working on your goals to build streaks and maintain consistency!
        </Text>
      </Surface>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Top Streaks Summary */}
      <Surface style={styles.summaryContainer}>
        <Text variant="titleLarge" style={styles.sectionTitle}>
          🔥 Current Streaks
        </Text>
        
        <View style={styles.topStreaksContainer}>
          {topStreaks.map((goal, index) => {
            const streak = streakData[goal.id];
            const target = streak.target;
            
            return (
              <Card key={goal.id} style={styles.topStreakCard}>
                <Card.Content style={styles.topStreakContent}>
                  <View style={styles.streakHeader}>
                    <Text style={styles.streakIcon}>
                      {getStreakIcon(streak.current, target)}
                    </Text>
                    <View style={styles.streakInfo}>
                      <Text variant="titleMedium" style={styles.streakTitle}>
                        {goal.title}
                      </Text>
                      <Text variant="bodySmall" style={styles.streakSubtitle}>
                        {streak.current} day streak
                      </Text>
                    </View>
                    <Text 
                      variant="headlineSmall" 
                      style={[
                        styles.streakNumber,
                        { color: getStreakColor(streak.current, target) }
                      ]}
                    >
                      {streak.current}
                    </Text>
                  </View>
                  
                  <ProgressBar
                    progress={Math.min(streak.current / target, 1)}
                    color={getStreakColor(streak.current, target)}
                    style={styles.streakProgress}
                  />
                  
                  <Text variant="bodySmall" style={styles.streakMessage}>
                    {getStreakMessage(streak.current, target, goal.title)}
                  </Text>
                </Card.Content>
              </Card>
            );
          })}
        </View>
      </Surface>

      {/* Detailed Streak Information */}
      <Surface style={styles.detailsContainer}>
        <Text variant="titleLarge" style={styles.sectionTitle}>
          Streak Details
        </Text>
        
        {activeStreaks.map(goal => {
          const streak = streakData[goal.id];
          const milestones = getStreakMilestones(streak.current, streak.target);
          
          return (
            <Card key={goal.id} style={styles.detailCard}>
              <Card.Content style={styles.detailContent}>
                <View style={styles.detailHeader}>
                  <View style={styles.goalInfo}>
                    <Text variant="titleMedium" style={styles.goalTitle}>
                      {goal.title}
                    </Text>
                    <View style={styles.streakStats}>
                      <Chip
                        icon={() => <Text>{getStreakIcon(streak.current, streak.target)}</Text>}
                        style={[
                          styles.streakChip,
                          { backgroundColor: getStreakColor(streak.current, streak.target) }
                        ]}
                        textStyle={styles.streakChipText}
                      >
                        {streak.current} days
                      </Chip>
                      
                      <Text variant="bodySmall" style={styles.longestStreak}>
                        Best: {streak.longest} days
                      </Text>
                    </View>
                  </View>
                  
                  <IconButton
                    icon="chart-line"
                    size={24}
                    onPress={() => onViewStreakDetails?.(goal)}
                  />
                </View>

                {/* Milestone Progress */}
                <View style={styles.milestonesContainer}>
                  <Text variant="bodyMedium" style={styles.milestonesTitle}>
                    Milestones
                  </Text>
                  <View style={styles.milestones}>
                    {milestones.slice(0, 6).map(milestone => (
                      <View 
                        key={milestone.days}
                        style={[
                          styles.milestone,
                          milestone.achieved && styles.milestoneAchieved,
                          milestone.isTarget && styles.milestoneTarget
                        ]}
                      >
                        <Text 
                          variant="bodySmall" 
                          style={[
                            styles.milestoneText,
                            milestone.achieved && styles.milestoneTextAchieved
                          ]}
                        >
                          {milestone.label}
                        </Text>
                        {milestone.achieved && (
                          <Text style={styles.milestoneCheck}>✓</Text>
                        )}
                      </View>
                    ))}
                  </View>
                </View>

                {/* Last Achievement */}
                <View style={styles.lastAchievedContainer}>
                  <Text variant="bodySmall" style={styles.lastAchievedLabel}>
                    Last achieved: {formatLastAchieved(streak.lastAchieved)}
                  </Text>
                  
                  {streak.current === 0 && (
                    <Button
                      mode="outlined"
                      compact
                      onPress={() => onMotivateUser?.(goal)}
                      style={styles.motivateButton}
                    >
                      Get Motivated
                    </Button>
                  )}
                </View>
              </Card.Content>
            </Card>
          );
        })}
      </Surface>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    ...commonStyles.shadow,
  },
  loadingText: {
    color: colors.placeholder,
  },
  emptyContainer: {
    padding: 40,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    ...commonStyles.shadow,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    color: colors.placeholder,
    textAlign: 'center',
    lineHeight: 20,
  },
  summaryContainer: {
    margin: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  detailsContainer: {
    margin: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  sectionTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  topStreaksContainer: {
    gap: 12,
  },
  topStreakCard: {
    backgroundColor: colors.background,
    ...commonStyles.shadow,
  },
  topStreakContent: {
    padding: 16,
  },
  streakHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  streakIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  streakInfo: {
    flex: 1,
  },
  streakTitle: {
    color: colors.text,
    fontWeight: '600',
  },
  streakSubtitle: {
    color: colors.placeholder,
    marginTop: 2,
  },
  streakNumber: {
    fontWeight: 'bold',
  },
  streakProgress: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.outline,
    marginBottom: 8,
  },
  streakMessage: {
    color: colors.placeholder,
    fontStyle: 'italic',
  },
  detailCard: {
    backgroundColor: colors.background,
    marginBottom: 12,
    ...commonStyles.shadow,
  },
  detailContent: {
    padding: 16,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  goalInfo: {
    flex: 1,
  },
  goalTitle: {
    color: colors.text,
    fontWeight: '600',
    marginBottom: 8,
  },
  streakStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  streakChip: {
    height: 28,
  },
  streakChipText: {
    color: colors.background,
    fontSize: 12,
    fontWeight: 'bold',
  },
  longestStreak: {
    color: colors.placeholder,
  },
  milestonesContainer: {
    marginBottom: 16,
  },
  milestonesTitle: {
    color: colors.text,
    fontWeight: '500',
    marginBottom: 8,
  },
  milestones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  milestone: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.outline,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  milestoneAchieved: {
    backgroundColor: colors.success,
  },
  milestoneTarget: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  milestoneText: {
    fontSize: 12,
    color: colors.placeholder,
  },
  milestoneTextAchieved: {
    color: colors.background,
    fontWeight: 'bold',
  },
  milestoneCheck: {
    fontSize: 12,
    color: colors.background,
    fontWeight: 'bold',
  },
  lastAchievedContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastAchievedLabel: {
    color: colors.placeholder,
  },
  motivateButton: {
    borderColor: colors.primary,
  },
});

export default GoalStreakDisplay;