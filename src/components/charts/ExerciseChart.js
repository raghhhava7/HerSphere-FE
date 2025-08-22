import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Surface, Card, SegmentedButtons } from 'react-native-paper';
import { LineChart, BarChart } from 'react-native-chart-kit';
import BaseChart, { getChartConfig, getChartDimensions } from './BaseChart';
import { ExerciseEmptyState } from '../analytics/EmptyStateComponent';
import { colors } from '../../utils/theme';

/**
 * Exercise tracking charts with steps and activity types
 * Shows both step trends and activity distribution
 */
const ExerciseChart = ({ 
  data, 
  timeRange = '7d',
  style = {} 
}) => {
  const [viewMode, setViewMode] = useState('steps'); // 'steps' or 'activities'

  // Handle empty or invalid data
  if (!data || (!data.steps && !data.activities)) {
    return <ExerciseEmptyState onActionPress={() => console.log('Navigate to exercise logging')} />;
  }

  // Prepare steps chart data
  const stepsChartData = data.steps ? {
    labels: data.steps.map(item => {
      const date = new Date(item.date);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }),
    datasets: [
      {
        data: data.steps.map(item => item.count),
        color: (opacity = 1) => `rgba(255, 99, 132, ${opacity})`, // Red for steps
        strokeWidth: 3,
      },
    ],
  } : null;

  // Prepare activities chart data
  const activitiesChartData = data.activities ? {
    labels: Object.keys(data.activities),
    datasets: [
      {
        data: Object.values(data.activities),
        colors: [
          (opacity = 1) => `rgba(255, 99, 132, ${opacity})`, // Red
          (opacity = 1) => `rgba(54, 162, 235, ${opacity})`, // Blue
          (opacity = 1) => `rgba(255, 205, 86, ${opacity})`, // Yellow
          (opacity = 1) => `rgba(75, 192, 192, ${opacity})`, // Green
          (opacity = 1) => `rgba(153, 102, 255, ${opacity})`, // Purple
        ],
      },
    ],
  } : null;

  const chartConfig = {
    ...getChartConfig(),
    decimalPlaces: 0,
  };

  // Calculate statistics
  const totalSteps = data.steps ? data.steps.reduce((sum, item) => sum + item.count, 0) : 0;
  const averageSteps = data.steps ? totalSteps / data.steps.length : 0;
  const totalActivities = data.activities ? Object.values(data.activities).reduce((sum, count) => sum + count, 0) : 0;
  const stepGoal = 8000; // Daily step goal

  const renderStepsView = () => (
    <>
      {/* Steps Statistics */}
      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: '#FF6384' }]}>
              {Math.round(averageSteps).toLocaleString()}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Daily Average
            </Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: averageSteps >= stepGoal ? colors.success : colors.warning }]}>
              {((averageSteps / stepGoal) * 100).toFixed(0)}%
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Goal Progress
            </Text>
          </Card.Content>
        </Card>
      </View>

      {/* Steps Chart */}
      {stepsChartData && (
        <LineChart
          data={stepsChartData}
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
      )}

      {/* Steps Insights */}
      <Surface style={styles.insightContainer}>
        <Text variant="bodyMedium" style={styles.insightText}>
          {averageSteps >= stepGoal 
            ? `🎯 Excellent! You're exceeding your daily step goal of ${stepGoal.toLocaleString()}.`
            : `🚶‍♂️ You need ${Math.round(stepGoal - averageSteps).toLocaleString()} more steps daily to reach your goal.`
          }
        </Text>
      </Surface>
    </>
  );

  const renderActivitiesView = () => (
    <>
      {/* Activities Statistics */}
      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.primary }]}>
              {totalActivities}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Total Sessions
            </Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.secondary }]}>
              {data.activities ? Object.keys(data.activities).length : 0}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Activity Types
            </Text>
          </Card.Content>
        </Card>
      </View>

      {/* Activities Chart */}
      {activitiesChartData && (
        <BarChart
          data={activitiesChartData}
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
      )}

      {/* Activities Insights */}
      <Surface style={styles.insightContainer}>
        <Text variant="bodyMedium" style={styles.insightText}>
          {data.activities && Object.keys(data.activities).length > 0
            ? `🏋️‍♀️ Great variety! You've engaged in ${Object.keys(data.activities).length} different activities.`
            : `💪 Try adding more variety to your exercise routine for better overall fitness.`
          }
        </Text>
      </Surface>
    </>
  );

  return (
    <BaseChart title="Exercise Tracking" style={style}>
      {/* View Mode Selector */}
      <SegmentedButtons
        value={viewMode}
        onValueChange={setViewMode}
        buttons={[
          {
            value: 'steps',
            label: 'Steps',
            icon: 'walk',
          },
          {
            value: 'activities',
            label: 'Activities',
            icon: 'dumbbell',
          },
        ]}
        style={styles.segmentedButtons}
      />

      {/* Render based on view mode */}
      {viewMode === 'steps' ? renderStepsView() : renderActivitiesView()}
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
  segmentedButtons: {
    marginBottom: 16,
    backgroundColor: colors.surface,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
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
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  insightContainer: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.lightPink,
  },
  insightText: {
    color: colors.text,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default ExerciseChart;