import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Surface, Card, ProgressBar } from 'react-native-paper';
import { LineChart } from 'react-native-chart-kit';
import BaseChart, { getChartConfig, getChartDimensions } from './BaseChart';
import { colors } from '../../utils/theme';

/**
 * Shambhavi Kriya practice progress visualization
 * Shows meditation consistency, duration trends, and milestones
 */
const ShambhaviKriyaChart = ({ 
  data, 
  timeRange = '30d',
  style = {} 
}) => {
  // Handle empty or invalid data
  if (!data || !data.sessions || data.sessions.length === 0) {
    return (
      <BaseChart title="Shambhavi Kriya Practice" style={style}>
        <View style={styles.emptyState}>
          <Text variant="bodyMedium" style={styles.emptyText}>
            🧘‍♀️ No Shambhavi Kriya data available
          </Text>
          <Text variant="bodySmall" style={styles.emptySubtext}>
            Start logging your meditation sessions to track progress
          </Text>
        </View>
      </BaseChart>
    );
  }

  // Prepare duration trend data
  const durationData = {
    labels: data.sessions.map(session => {
      const date = new Date(session.date);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }),
    datasets: [
      {
        data: data.sessions.map(session => session.duration),
        color: (opacity = 1) => `rgba(156, 39, 176, ${opacity})`, // Purple for meditation
        strokeWidth: 3,
      },
    ],
  };

  const chartConfig = {
    ...getChartConfig(),
    decimalPlaces: 0,
    propsForDots: {
      r: '5',
      strokeWidth: '2',
      stroke: '#9C27B0',
      fill: '#9C27B0',
    },
  };

  // Calculate statistics
  const totalSessions = data.sessions.length;
  const totalMinutes = data.sessions.reduce((sum, session) => sum + session.duration, 0);
  const averageDuration = totalMinutes / totalSessions;
  const longestSession = Math.max(...data.sessions.map(s => s.duration));
  const currentStreak = data.currentStreak || 0;
  const longestStreak = data.longestStreak || 0;

  // Calculate consistency (sessions per week)
  const daysTracked = Math.max(1, Math.ceil((new Date() - new Date(data.sessions[0].date)) / (24 * 60 * 60 * 1000)));
  const weeksTracked = Math.max(1, daysTracked / 7);
  const sessionsPerWeek = totalSessions / weeksTracked;

  // Progress towards goals
  const weeklyGoal = 7; // Daily practice goal
  const durationGoal = 21; // 21 minutes per session goal
  const weeklyProgress = Math.min(100, (sessionsPerWeek / weeklyGoal) * 100);
  const durationProgress = Math.min(100, (averageDuration / durationGoal) * 100);

  // Get practice level
  const getPracticeLevel = () => {
    if (totalSessions >= 365 && averageDuration >= 21) return { level: 'Master', color: '#9C27B0' };
    if (totalSessions >= 180 && averageDuration >= 15) return { level: 'Advanced', color: '#673AB7' };
    if (totalSessions >= 90 && averageDuration >= 10) return { level: 'Intermediate', color: '#3F51B5' };
    if (totalSessions >= 30) return { level: 'Beginner', color: '#2196F3' };
    return { level: 'Novice', color: colors.placeholder };
  };

  const practiceLevel = getPracticeLevel();

  return (
    <BaseChart title="Shambhavi Kriya Practice" style={style}>
      {/* Practice Level */}
      <Surface style={styles.levelContainer}>
        <Text variant="titleMedium" style={styles.levelTitle}>
          Practice Level
        </Text>
        <Text variant="headlineMedium" style={[styles.levelValue, { color: practiceLevel.color }]}>
          {practiceLevel.level}
        </Text>
        <Text variant="bodyMedium" style={styles.levelSubtext}>
          {totalSessions} sessions completed
        </Text>
      </Surface>

      {/* Statistics Grid */}
      <View style={styles.statsGrid}>
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: '#9C27B0' }]}>
              {averageDuration.toFixed(0)}m
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Avg Duration
            </Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.success }]}>
              {currentStreak}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Current Streak
            </Text>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.secondary }]}>
              {longestSession}m
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Longest Session
            </Text>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.primary }]}>
              {sessionsPerWeek.toFixed(1)}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Sessions/Week
            </Text>
          </Card.Content>
        </Card>
      </View>

      {/* Progress Bars */}
      <Surface style={styles.progressContainer}>
        <Text variant="titleMedium" style={styles.progressTitle}>
          Goals Progress
        </Text>
        
        <View style={styles.progressItem}>
          <View style={styles.progressHeader}>
            <Text variant="bodyMedium" style={styles.progressLabel}>
              Weekly Consistency
            </Text>
            <Text variant="bodySmall" style={styles.progressValue}>
              {weeklyProgress.toFixed(0)}%
            </Text>
          </View>
          <ProgressBar 
            progress={weeklyProgress / 100} 
            color="#9C27B0"
            style={styles.progressBar}
          />
        </View>

        <View style={styles.progressItem}>
          <View style={styles.progressHeader}>
            <Text variant="bodyMedium" style={styles.progressLabel}>
              Duration Goal (21min)
            </Text>
            <Text variant="bodySmall" style={styles.progressValue}>
              {durationProgress.toFixed(0)}%
            </Text>
          </View>
          <ProgressBar 
            progress={durationProgress / 100} 
            color="#673AB7"
            style={styles.progressBar}
          />
        </View>
      </Surface>

      {/* Duration Trend Chart */}
      <LineChart
        data={durationData}
        width={getChartDimensions().width - 32}
        height={200}
        chartConfig={chartConfig}
        bezier
        style={styles.chart}
        withInnerLines={true}
        withOuterLines={false}
        withVerticalLines={false}
        withHorizontalLines={true}
        withDots={true}
        withShadow={false}
        fromZero={true}
      />

      {/* Milestones */}
      <Surface style={styles.milestonesContainer}>
        <Text variant="titleMedium" style={styles.milestonesTitle}>
          🏆 Milestones
        </Text>
        <View style={styles.milestonesList}>
          <View style={[styles.milestone, totalSessions >= 7 && styles.milestoneAchieved]}>
            <Text variant="bodySmall" style={styles.milestoneText}>
              First Week (7 sessions) {totalSessions >= 7 ? '✅' : `${totalSessions}/7`}
            </Text>
          </View>
          <View style={[styles.milestone, totalSessions >= 30 && styles.milestoneAchieved]}>
            <Text variant="bodySmall" style={styles.milestoneText}>
              First Month (30 sessions) {totalSessions >= 30 ? '✅' : `${totalSessions}/30`}
            </Text>
          </View>
          <View style={[styles.milestone, totalSessions >= 108 && styles.milestoneAchieved]}>
            <Text variant="bodySmall" style={styles.milestoneText}>
              Sacred Number (108 sessions) {totalSessions >= 108 ? '✅' : `${totalSessions}/108`}
            </Text>
          </View>
          <View style={[styles.milestone, longestStreak >= 21 && styles.milestoneAchieved]}>
            <Text variant="bodySmall" style={styles.milestoneText}>
              21-Day Habit (21-day streak) {longestStreak >= 21 ? '✅' : `${longestStreak}/21`}
            </Text>
          </View>
        </View>
      </Surface>

      {/* Insights */}
      <Surface style={styles.insightContainer}>
        <Text variant="bodyMedium" style={styles.insightText}>
          {currentStreak >= 7
            ? `🔥 Amazing! You're on a ${currentStreak}-day streak. Consistency is the key to transformation.`
            : averageDuration >= 15
            ? `🧘‍♀️ Your sessions are getting deeper. Quality practice leads to profound experiences.`
            : `🌱 Every session counts. Even short practices build the foundation for spiritual growth.`
          }
        </Text>
      </Surface>
    </BaseChart>
  );
};

const styles = StyleSheet.create({
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: colors.placeholder,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    color: colors.placeholder,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  levelContainer: {
    alignItems: 'center',
    marginBottom: 16,
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 12,
  },
  levelTitle: {
    color: colors.text,
    marginBottom: 8,
  },
  levelValue: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  levelSubtext: {
    color: colors.placeholder,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  statCard: {
    width: '48%',
    backgroundColor: colors.surface,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  statValue: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    color: colors.placeholder,
    textAlign: 'center',
  },
  progressContainer: {
    marginBottom: 16,
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 12,
  },
  progressTitle: {
    color: colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  progressItem: {
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    color: colors.text,
  },
  progressValue: {
    color: colors.placeholder,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  milestonesContainer: {
    marginTop: 12,
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 12,
  },
  milestonesTitle: {
    color: colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  milestonesList: {
    gap: 8,
  },
  milestone: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.disabled,
  },
  milestoneAchieved: {
    backgroundColor: colors.lightGreen,
    borderColor: colors.success,
  },
  milestoneText: {
    color: colors.text,
    textAlign: 'center',
  },
  insightContainer: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.lightPurple,
  },
  insightText: {
    color: colors.text,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default ShambhaviKriyaChart;