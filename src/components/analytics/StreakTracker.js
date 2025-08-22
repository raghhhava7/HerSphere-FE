import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Surface, Card, Chip, ProgressBar } from 'react-native-paper';
import { colors, commonStyles } from '../../utils/theme';

const StreakTracker = ({ goals = [], streakHistory = [] }) => {
  // Calculate streak statistics
  const getStreakStats = () => {
    const activeStreaks = goals.filter(g => g.streak > 0);
    const totalStreakDays = goals.reduce((sum, g) => sum + g.streak, 0);
    const longestStreak = Math.max(...goals.map(g => g.streak), 0);
    const averageStreak = activeStreaks.length > 0 
      ? totalStreakDays / activeStreaks.length 
      : 0;

    return {
      activeStreaks: activeStreaks.length,
      totalStreakDays,
      longestStreak,
      averageStreak: Math.round(averageStreak * 10) / 10,
    };
  };

  // Get streak level and emoji based on streak count
  const getStreakLevel = (streak) => {
    if (streak >= 100) return { level: 'Legendary', emoji: '👑', color: colors.warning };
    if (streak >= 50) return { level: 'Master', emoji: '🏆', color: colors.success };
    if (streak >= 30) return { level: 'Expert', emoji: '⭐', color: colors.primary };
    if (streak >= 14) return { level: 'Advanced', emoji: '🔥', color: colors.secondary };
    if (streak >= 7) return { level: 'Intermediate', emoji: '💪', color: colors.info };
    if (streak >= 3) return { level: 'Beginner', emoji: '🌱', color: colors.placeholder };
    return { level: 'Starting', emoji: '🎯', color: colors.outline };
  };

  // Calculate streak momentum (trend)
  const getStreakMomentum = (goalId) => {
    const goalHistory = streakHistory.filter(h => h.goalId === goalId);
    if (goalHistory.length < 2) return 'stable';
    
    const recent = goalHistory.slice(-7); // Last 7 days
    const increasing = recent.filter((h, i) => i > 0 && h.streak > recent[i-1].streak).length;
    const decreasing = recent.filter((h, i) => i > 0 && h.streak < recent[i-1].streak).length;
    
    if (increasing > decreasing) return 'increasing';
    if (decreasing > increasing) return 'decreasing';
    return 'stable';
  };

  // Get momentum icon and color
  const getMomentumDisplay = (momentum) => {
    switch (momentum) {
      case 'increasing':
        return { icon: '📈', color: colors.success, text: 'Growing' };
      case 'decreasing':
        return { icon: '📉', color: colors.error, text: 'Declining' };
      default:
        return { icon: '➡️', color: colors.placeholder, text: 'Stable' };
    }
  };

  // Generate streak calendar for a goal (last 30 days)
  const generateStreakCalendar = (goalId) => {
    const days = [];
    const today = new Date();
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Check if this day had activity (simplified logic)
      const hasActivity = streakHistory.some(h => 
        h.goalId === goalId && 
        new Date(h.date).toDateString() === date.toDateString() &&
        h.completed
      );
      
      days.push({
        date: date.getDate(),
        hasActivity,
        isToday: i === 0,
      });
    }
    
    return days;
  };

  const stats = getStreakStats();
  const goalsWithStreaks = goals.filter(g => g.streak > 0).sort((a, b) => b.streak - a.streak);

  if (goals.length === 0) {
    return (
      <Surface style={styles.emptyContainer}>
        <Text variant="titleMedium" style={styles.emptyTitle}>
          No Streak Data
        </Text>
        <Text variant="bodyMedium" style={styles.emptyText}>
          Start working on your goals to build streaks!
        </Text>
      </Surface>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Streak Overview Stats */}
      <Surface style={styles.statsContainer}>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Streak Overview
        </Text>
        
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.primary }]}>
              {stats.activeStreaks}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Active Streaks
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.success }]}>
              {stats.longestStreak}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Longest Streak
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.warning }]}>
              {stats.totalStreakDays}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Total Days
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.secondary }]}>
              {stats.averageStreak}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Average Streak
            </Text>
          </View>
        </View>
      </Surface>

      {/* Active Streaks List */}
      {goalsWithStreaks.length > 0 && (
        <Surface style={styles.streaksContainer}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Active Streaks
          </Text>
          
          {goalsWithStreaks.map((goal) => {
            const streakLevel = getStreakLevel(goal.streak);
            const momentum = getStreakMomentum(goal.id);
            const momentumDisplay = getMomentumDisplay(momentum);
            const calendar = generateStreakCalendar(goal.id);
            
            return (
              <Card key={goal.id} style={styles.streakCard}>
                <Card.Content style={styles.streakContent}>
                  {/* Streak Header */}
                  <View style={styles.streakHeader}>
                    <View style={styles.streakTitleRow}>
                      <Text variant="titleMedium" style={styles.streakTitle}>
                        {goal.title}
                      </Text>
                      <View style={styles.streakBadges}>
                        <Chip
                          icon={() => <Text>{streakLevel.emoji}</Text>}
                          style={[styles.levelChip, { backgroundColor: streakLevel.color }]}
                          textStyle={styles.levelChipText}
                          compact
                        >
                          {streakLevel.level}
                        </Chip>
                      </View>
                    </View>
                    
                    <View style={styles.streakStats}>
                      <View style={styles.streakStat}>
                        <Text variant="headlineMedium" style={[styles.streakNumber, { color: streakLevel.color }]}>
                          {goal.streak}
                        </Text>
                        <Text variant="bodySmall" style={styles.streakLabel}>
                          Days
                        </Text>
                      </View>
                      
                      <View style={styles.momentumIndicator}>
                        <Text style={styles.momentumIcon}>{momentumDisplay.icon}</Text>
                        <Text 
                          variant="bodySmall" 
                          style={[styles.momentumText, { color: momentumDisplay.color }]}
                        >
                          {momentumDisplay.text}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Streak Calendar */}
                  <View style={styles.calendarContainer}>
                    <Text variant="bodyMedium" style={styles.calendarTitle}>
                      Last 30 Days
                    </Text>
                    <View style={styles.calendar}>
                      {calendar.map((day, index) => (
                        <View
                          key={index}
                          style={[
                            styles.calendarDay,
                            day.hasActivity && styles.calendarDayActive,
                            day.isToday && styles.calendarDayToday,
                          ]}
                        >
                          <Text 
                            variant="bodySmall" 
                            style={[
                              styles.calendarDayText,
                              day.hasActivity && styles.calendarDayActiveText,
                              day.isToday && styles.calendarDayTodayText,
                            ]}
                          >
                            {day.date}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  {/* Progress to Next Level */}
                  <View style={styles.progressContainer}>
                    <Text variant="bodyMedium" style={styles.progressLabel}>
                      Progress to Next Level
                    </Text>
                    {(() => {
                      const nextMilestone = [7, 14, 30, 50, 100].find(m => m > goal.streak) || 100;
                      const progress = goal.streak / nextMilestone;
                      const remaining = nextMilestone - goal.streak;
                      
                      return (
                        <>
                          <ProgressBar
                            progress={Math.min(progress, 1)}
                            color={streakLevel.color}
                            style={styles.progressBar}
                          />
                          <Text variant="bodySmall" style={styles.progressText}>
                            {remaining > 0 ? `${remaining} days to ${nextMilestone}-day milestone` : 'Milestone achieved!'}
                          </Text>
                        </>
                      );
                    })()}
                  </View>
                </Card.Content>
              </Card>
            );
          })}
        </Surface>
      )}

      {/* Goals Without Streaks */}
      {goals.filter(g => g.streak === 0).length > 0 && (
        <Surface style={styles.noStreaksContainer}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Build Your Streaks
          </Text>
          <Text variant="bodyMedium" style={styles.noStreaksText}>
            These goals are waiting for you to start building streaks:
          </Text>
          
          <View style={styles.noStreaksList}>
            {goals.filter(g => g.streak === 0).map((goal) => (
              <Chip
                key={goal.id}
                style={styles.noStreakChip}
                textStyle={styles.noStreakChipText}
              >
                {goal.title}
              </Chip>
            ))}
          </View>
        </Surface>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    padding: 40,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    margin: 16,
    ...commonStyles.shadow,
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
  },
  statsContainer: {
    margin: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  sectionTitle: {
    color: colors.text,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    width: '48%',
    marginBottom: 16,
  },
  statValue: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    color: colors.placeholder,
    textAlign: 'center',
  },
  streaksContainer: {
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  streakCard: {
    marginBottom: 16,
    backgroundColor: colors.background,
  },
  streakContent: {
    padding: 16,
  },
  streakHeader: {
    marginBottom: 16,
  },
  streakTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  streakTitle: {
    color: colors.text,
    fontWeight: '600',
    flex: 1,
  },
  streakBadges: {
    marginLeft: 8,
  },
  levelChip: {
    height: 28,
  },
  levelChipText: {
    color: colors.background,
    fontSize: 11,
    fontWeight: 'bold',
  },
  streakStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  streakStat: {
    alignItems: 'center',
  },
  streakNumber: {
    fontWeight: 'bold',
  },
  streakLabel: {
    color: colors.placeholder,
  },
  momentumIndicator: {
    alignItems: 'center',
  },
  momentumIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  momentumText: {
    fontWeight: '500',
  },
  calendarContainer: {
    marginBottom: 16,
  },
  calendarTitle: {
    color: colors.text,
    fontWeight: '500',
    marginBottom: 8,
  },
  calendar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
  },
  calendarDay: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.outline,
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarDayActive: {
    backgroundColor: colors.success,
  },
  calendarDayToday: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  calendarDayText: {
    color: colors.background,
    fontSize: 10,
    fontWeight: '500',
  },
  calendarDayActiveText: {
    color: colors.background,
  },
  calendarDayTodayText: {
    color: colors.primary,
  },
  progressContainer: {
    marginTop: 8,
  },
  progressLabel: {
    color: colors.text,
    fontWeight: '500',
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.outline,
    marginBottom: 4,
  },
  progressText: {
    color: colors.placeholder,
    textAlign: 'center',
  },
  noStreaksContainer: {
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  noStreaksText: {
    color: colors.placeholder,
    textAlign: 'center',
    marginBottom: 12,
  },
  noStreaksList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  noStreakChip: {
    backgroundColor: colors.outline,
  },
  noStreakChipText: {
    color: colors.text,
  },
});

export default StreakTracker;