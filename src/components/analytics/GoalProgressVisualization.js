import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Text, Surface, Card } from 'react-native-paper';
import { ProgressChart, TrendChart, ComparisonChart } from '../charts';
import { colors, commonStyles } from '../../utils/theme';

const { width: screenWidth } = Dimensions.get('window');

const GoalProgressVisualization = ({ goals = [], progressHistory = [] }) => {
  // Transform goals data for different chart types
  const getProgressChartData = () => {
    return goals.map(goal => ({
      label: goal.title.length > 15 ? goal.title.substring(0, 15) + '...' : goal.title,
      progress: goal.progress,
      subtitle: `${Math.round(goal.progress * 100)}%`,
      color: getProgressColor(goal.progress),
    }));
  };

  const getCompletionRateData = () => {
    const completedGoals = goals.filter(g => g.progress >= 1).length;
    const activeGoals = goals.filter(g => g.status === 'active').length;
    const pausedGoals = goals.filter(g => g.status === 'paused').length;
    const failedGoals = goals.filter(g => g.status === 'failed').length;

    return [
      { label: 'Completed', value: completedGoals, color: colors.success },
      { label: 'Active', value: activeGoals, color: colors.primary },
      { label: 'Paused', value: pausedGoals, color: colors.secondary },
      { label: 'Failed', value: failedGoals, color: colors.error },
    ].filter(item => item.value > 0);
  };

  const getStreakData = () => {
    return goals
      .filter(goal => goal.streak > 0)
      .sort((a, b) => b.streak - a.streak)
      .slice(0, 5)
      .map(goal => ({
        label: goal.title.length > 10 ? goal.title.substring(0, 10) + '...' : goal.title,
        value: goal.streak,
        color: colors.warning,
      }));
  };

  const getProgressTrendData = () => {
    if (!progressHistory || progressHistory.length === 0) {
      return [];
    }

    // Group progress history by date and calculate average progress
    const groupedData = progressHistory.reduce((acc, entry) => {
      const date = entry.date.split('T')[0]; // Get date part only
      if (!acc[date]) {
        acc[date] = { date, totalProgress: 0, count: 0 };
      }
      acc[date].totalProgress += entry.progress;
      acc[date].count += 1;
      return acc;
    }, {});

    return Object.values(groupedData)
      .map(item => ({
        date: item.date,
        value: item.totalProgress / item.count,
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(-30); // Last 30 days
  };

  const getProgressColor = (progress) => {
    if (progress >= 0.9) return colors.success;
    if (progress >= 0.7) return colors.primary;
    if (progress >= 0.5) return colors.secondary;
    return colors.error;
  };

  const calculateOverallStats = () => {
    if (goals.length === 0) return { avgProgress: 0, totalStreak: 0, completionRate: 0 };

    const avgProgress = goals.reduce((sum, goal) => sum + goal.progress, 0) / goals.length;
    const totalStreak = goals.reduce((sum, goal) => sum + goal.streak, 0);
    const completedGoals = goals.filter(g => g.progress >= 1).length;
    const completionRate = (completedGoals / goals.length) * 100;

    return { avgProgress, totalStreak, completionRate };
  };

  const stats = calculateOverallStats();
  const progressChartData = getProgressChartData();
  const completionRateData = getCompletionRateData();
  const streakData = getStreakData();
  const trendData = getProgressTrendData();

  if (goals.length === 0) {
    return (
      <Surface style={styles.emptyContainer}>
        <Text variant="titleMedium" style={styles.emptyTitle}>
          No Goals to Visualize
        </Text>
        <Text variant="bodyMedium" style={styles.emptyText}>
          Create some goals to see your progress visualizations here.
        </Text>
      </Surface>
    );
  }

  return (
    <View style={styles.container}>
      {/* Overall Stats */}
      <Surface style={styles.statsContainer}>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Goal Overview
        </Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.primary }]}>
              {Math.round(stats.avgProgress * 100)}%
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Avg Progress
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.success }]}>
              {Math.round(stats.completionRate)}%
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Completion Rate
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.warning }]}>
              {stats.totalStreak}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Total Streak Days
            </Text>
          </View>
        </View>
      </Surface>

      {/* Individual Goal Progress */}
      {progressChartData.length > 0 && (
        <ProgressChart
          data={progressChartData}
          title="Individual Goal Progress"
          showPercentage={true}
          height={Math.max(200, progressChartData.length * 40)}
        />
      )}

      {/* Goal Status Distribution */}
      {completionRateData.length > 0 && (
        <Card style={styles.chartCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.chartTitle}>
              Goal Status Distribution
            </Text>
            <View style={styles.distributionContainer}>
              {completionRateData.map((item, index) => (
                <View key={index} style={styles.distributionItem}>
                  <View 
                    style={[
                      styles.distributionColor, 
                      { backgroundColor: item.color }
                    ]} 
                  />
                  <Text variant="bodyMedium" style={styles.distributionLabel}>
                    {item.label}
                  </Text>
                  <Text variant="bodyMedium" style={styles.distributionValue}>
                    {item.value}
                  </Text>
                </View>
              ))}
            </View>
          </Card.Content>
        </Card>
      )}

      {/* Streak Leaderboard */}
      {streakData.length > 0 && (
        <ComparisonChart
          data={streakData}
          title="Goal Streaks"
          yAxisLabel="Days"
          height={200}
        />
      )}

      {/* Progress Trend */}
      {trendData.length > 0 && (
        <TrendChart
          data={trendData}
          title="Progress Trend (Last 30 Days)"
          yAxisLabel="Avg Progress"
          height={200}
          showDataPoints={true}
        />
      )}
    </View>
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
    lineHeight: 20,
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
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    color: colors.placeholder,
    textAlign: 'center',
  },
  chartCard: {
    margin: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  chartTitle: {
    color: colors.text,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  distributionContainer: {
    gap: 12,
  },
  distributionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  distributionColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
  },
  distributionLabel: {
    flex: 1,
    color: colors.text,
  },
  distributionValue: {
    color: colors.text,
    fontWeight: '500',
    minWidth: 30,
    textAlign: 'right',
  },
});

export default GoalProgressVisualization;