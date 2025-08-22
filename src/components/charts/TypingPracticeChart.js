import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Surface, Card, SegmentedButtons } from 'react-native-paper';
import { LineChart, BarChart } from 'react-native-chart-kit';
import BaseChart, { getChartConfig, getChartDimensions } from './BaseChart';
import { colors } from '../../utils/theme';

/**
 * Typing practice progress visualization
 * Shows WPM trends, accuracy improvements, and skill development
 */
const TypingPracticeChart = ({ 
  data, 
  timeRange = '30d',
  style = {} 
}) => {
  const [viewMode, setViewMode] = useState('wpm'); // 'wpm', 'accuracy', 'progress'

  // Handle empty or invalid data
  if (!data || !data.sessions || data.sessions.length === 0) {
    return (
      <BaseChart title="Typing Practice Progress" style={style}>
        <View style={styles.emptyState}>
          <Text variant="bodyMedium" style={styles.emptyText}>
            ⌨️ No typing practice data available
          </Text>
          <Text variant="bodySmall" style={styles.emptySubtext}>
            Start practicing to track your typing speed and accuracy
          </Text>
        </View>
      </BaseChart>
    );
  }

  // Prepare WPM trend data
  const wpmData = {
    labels: data.sessions.map(session => {
      const date = new Date(session.date);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }),
    datasets: [
      {
        data: data.sessions.map(session => session.wpm),
        color: (opacity = 1) => `rgba(255, 152, 0, ${opacity})`, // Orange for WPM
        strokeWidth: 3,
      },
    ],
  };

  // Prepare accuracy trend data
  const accuracyData = {
    labels: data.sessions.map(session => {
      const date = new Date(session.date);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }),
    datasets: [
      {
        data: data.sessions.map(session => session.accuracy),
        color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`, // Green for accuracy
        strokeWidth: 3,
      },
    ],
  };

  // Prepare skill level progress data
  const skillLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
  const skillProgress = skillLevels.map(level => {
    const levelSessions = data.sessions.filter(session => session.skillLevel === level);
    return levelSessions.length;
  });

  const skillData = {
    labels: skillLevels,
    datasets: [
      {
        data: skillProgress,
        colors: [
          (opacity = 1) => `rgba(244, 67, 54, ${opacity})`, // Red
          (opacity = 1) => `rgba(255, 152, 0, ${opacity})`, // Orange
          (opacity = 1) => `rgba(76, 175, 80, ${opacity})`, // Green
          (opacity = 1) => `rgba(156, 39, 176, ${opacity})`, // Purple
        ],
      },
    ],
  };

  const chartConfig = {
    ...getChartConfig(),
    decimalPlaces: viewMode === 'accuracy' ? 1 : 0,
  };

  // Calculate statistics
  const totalSessions = data.sessions.length;
  const averageWPM = data.sessions.reduce((sum, session) => sum + session.wpm, 0) / totalSessions;
  const averageAccuracy = data.sessions.reduce((sum, session) => sum + session.accuracy, 0) / totalSessions;
  const bestWPM = Math.max(...data.sessions.map(s => s.wpm));
  const bestAccuracy = Math.max(...data.sessions.map(s => s.accuracy));
  const currentWPM = data.sessions[data.sessions.length - 1]?.wpm || 0;
  const currentAccuracy = data.sessions[data.sessions.length - 1]?.accuracy || 0;

  // Calculate improvement
  const firstSession = data.sessions[0];
  const lastSession = data.sessions[data.sessions.length - 1];
  const wpmImprovement = lastSession.wpm - firstSession.wpm;
  const accuracyImprovement = lastSession.accuracy - firstSession.accuracy;

  // Get skill level
  const getSkillLevel = (wpm, accuracy) => {
    if (wpm >= 70 && accuracy >= 95) return { level: 'Expert', color: '#9C27B0' };
    if (wpm >= 50 && accuracy >= 90) return { level: 'Advanced', color: '#4CAF50' };
    if (wpm >= 30 && accuracy >= 85) return { level: 'Intermediate', color: '#FF9800' };
    return { level: 'Beginner', color: '#F44336' };
  };

  const currentSkill = getSkillLevel(currentWPM, currentAccuracy);

  const renderWPMView = () => (
    <>
      <LineChart
        data={wpmData}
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
      
      <Surface style={styles.insightContainer}>
        <Text variant="bodyMedium" style={styles.insightText}>
          {wpmImprovement > 0
            ? `📈 Great progress! Your typing speed improved by ${wpmImprovement.toFixed(0)} WPM.`
            : `⌨️ Keep practicing! Consistency will help improve your typing speed.`
          }
        </Text>
      </Surface>
    </>
  );

  const renderAccuracyView = () => (
    <>
      <LineChart
        data={accuracyData}
        width={getChartDimensions().width - 32}
        height={200}
        chartConfig={{
          ...chartConfig,
          decimalPlaces: 1,
          propsForDots: {
            r: '5',
            strokeWidth: '2',
            stroke: '#4CAF50',
            fill: '#4CAF50',
          },
        }}
        bezier
        style={styles.chart}
        withInnerLines={true}
        withOuterLines={false}
        withVerticalLines={false}
        withHorizontalLines={true}
        withDots={true}
        withShadow={false}
        fromZero={false}
      />
      
      <Surface style={styles.insightContainer}>
        <Text variant="bodyMedium" style={styles.insightText}>
          {accuracyImprovement > 0
            ? `🎯 Excellent! Your accuracy improved by ${accuracyImprovement.toFixed(1)}%.`
            : `🔍 Focus on accuracy over speed. Precision builds muscle memory.`
          }
        </Text>
      </Surface>
    </>
  );

  const renderProgressView = () => (
    <>
      <BarChart
        data={skillData}
        width={getChartDimensions().width - 32}
        height={200}
        chartConfig={chartConfig}
        style={styles.chart}
        withInnerLines={false}
        withOuterLines={false}
        withVerticalLabels={true}
        withHorizontalLabels={true}
        fromZero={true}
        showValuesOnTopOfBars={true}
      />
      
      <Surface style={styles.insightContainer}>
        <Text variant="bodyMedium" style={styles.insightText}>
          🏆 You've completed {totalSessions} practice sessions across different skill levels.
        </Text>
      </Surface>
    </>
  );

  return (
    <BaseChart title="Typing Practice Progress" style={style}>
      {/* Current Skill Level */}
      <Surface style={styles.skillContainer}>
        <Text variant="titleMedium" style={styles.skillTitle}>
          Current Skill Level
        </Text>
        <Text variant="headlineMedium" style={[styles.skillValue, { color: currentSkill.color }]}>
          {currentSkill.level}
        </Text>
        <Text variant="bodyMedium" style={styles.skillSubtext}>
          {currentWPM} WPM • {currentAccuracy.toFixed(1)}% Accuracy
        </Text>
      </Surface>

      {/* Statistics Grid */}
      <View style={styles.statsGrid}>
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: '#FF9800' }]}>
              {averageWPM.toFixed(0)}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Avg WPM
            </Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: '#4CAF50' }]}>
              {averageAccuracy.toFixed(1)}%
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Avg Accuracy
            </Text>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.primary }]}>
              {bestWPM}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Best WPM
            </Text>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.secondary }]}>
              {totalSessions}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Sessions
            </Text>
          </Card.Content>
        </Card>
      </View>

      {/* View Mode Selector */}
      <SegmentedButtons
        value={viewMode}
        onValueChange={setViewMode}
        buttons={[
          {
            value: 'wpm',
            label: 'Speed',
            icon: 'speedometer',
          },
          {
            value: 'accuracy',
            label: 'Accuracy',
            icon: 'target',
          },
          {
            value: 'progress',
            label: 'Progress',
            icon: 'chart-bar',
          },
        ]}
        style={styles.segmentedButtons}
      />

      {/* Render based on view mode */}
      {viewMode === 'wpm' && renderWPMView()}
      {viewMode === 'accuracy' && renderAccuracyView()}
      {viewMode === 'progress' && renderProgressView()}

      {/* Goals Progress */}
      <Surface style={styles.goalsContainer}>
        <Text variant="titleMedium" style={styles.goalsTitle}>
          🎯 Typing Goals
        </Text>
        <View style={styles.goalsList}>
          <View style={[styles.goal, currentWPM >= 40 && styles.goalAchieved]}>
            <Text variant="bodySmall" style={styles.goalText}>
              Reach 40 WPM {currentWPM >= 40 ? '✅' : `(${currentWPM}/40)`}
            </Text>
          </View>
          <View style={[styles.goal, currentAccuracy >= 90 && styles.goalAchieved]}>
            <Text variant="bodySmall" style={styles.goalText}>
              90% Accuracy {currentAccuracy >= 90 ? '✅' : `(${currentAccuracy.toFixed(1)}%/90%)`}
            </Text>
          </View>
          <View style={[styles.goal, currentWPM >= 60 && styles.goalAchieved]}>
            <Text variant="bodySmall" style={styles.goalText}>
              Professional Level (60 WPM) {currentWPM >= 60 ? '✅' : `(${currentWPM}/60)`}
            </Text>
          </View>
          <View style={[styles.goal, totalSessions >= 50 && styles.goalAchieved]}>
            <Text variant="bodySmall" style={styles.goalText}>
              50 Practice Sessions {totalSessions >= 50 ? '✅' : `(${totalSessions}/50)`}
            </Text>
          </View>
        </View>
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
  skillContainer: {
    alignItems: 'center',
    marginBottom: 16,
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 12,
  },
  skillTitle: {
    color: colors.text,
    marginBottom: 8,
  },
  skillValue: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  skillSubtext: {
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
  segmentedButtons: {
    marginBottom: 16,
    backgroundColor: colors.surface,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  goalsContainer: {
    marginTop: 12,
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 12,
  },
  goalsTitle: {
    color: colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  goalsList: {
    gap: 8,
  },
  goal: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.disabled,
  },
  goalAchieved: {
    backgroundColor: colors.lightGreen,
    borderColor: colors.success,
  },
  goalText: {
    color: colors.text,
    textAlign: 'center',
  },
  insightContainer: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.lightOrange,
  },
  insightText: {
    color: colors.text,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default TypingPracticeChart;