import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Surface, Card } from 'react-native-paper';
import { LineChart } from 'react-native-chart-kit';
import BaseChart, { getChartConfig, getChartDimensions } from './BaseChart';
import { WaterIntakeEmptyState } from '../analytics/EmptyStateComponent';
import { colors } from '../../utils/theme';

/**
 * Water intake trend visualization component
 * Shows daily water consumption with goal line and insights
 */
const WaterIntakeChart = ({ 
  data, 
  timeRange = '7d',
  goal = 2.0, // Daily goal in liters
  style = {} 
}) => {
  // Handle empty or invalid data
  if (!data || !data.daily || data.daily.length === 0) {
    return <WaterIntakeEmptyState onActionPress={() => console.log('Navigate to water logging')} />;
  }

  // Prepare chart data
  const chartData = {
    labels: data.daily.map(item => {
      const date = new Date(item.date);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }),
    datasets: [
      {
        data: data.daily.map(item => item.amount / 1000), // Convert ml to liters
        color: (opacity = 1) => `rgba(54, 162, 235, ${opacity})`, // Blue for water
        strokeWidth: 3,
      },
      // Goal line
      {
        data: new Array(data.daily.length).fill(goal),
        color: (opacity = 1) => `rgba(255, 193, 7, ${opacity})`, // Yellow for goal
        strokeWidth: 2,
        withDots: false,
      },
    ],
  };

  const chartConfig = {
    ...getChartConfig(),
    decimalPlaces: 1,
    propsForDots: {
      r: '5',
      strokeWidth: '2',
      stroke: '#36A2EB',
      fill: '#36A2EB',
    },
  };

  // Calculate statistics
  const totalIntake = data.daily.reduce((sum, item) => sum + item.amount, 0) / 1000;
  const averageIntake = totalIntake / data.daily.length;
  const goalAchievedDays = data.daily.filter(item => item.amount >= goal * 1000).length;
  const goalPercentage = (goalAchievedDays / data.daily.length) * 100;

  return (
    <BaseChart title="Water Intake Trend" style={style}>
      {/* Statistics Cards */}
      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: '#36A2EB' }]}>
              {averageIntake.toFixed(1)}L
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Daily Average
            </Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: goalPercentage >= 70 ? colors.success : colors.warning }]}>
              {goalPercentage.toFixed(0)}%
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Goal Achievement
            </Text>
          </Card.Content>
        </Card>
      </View>

      {/* Chart */}
      <LineChart
        data={chartData}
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

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#36A2EB' }]} />
          <Text variant="bodySmall" style={styles.legendText}>Actual Intake</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#FFC107' }]} />
          <Text variant="bodySmall" style={styles.legendText}>Daily Goal ({goal}L)</Text>
        </View>
      </View>

      {/* Insights */}
      <Surface style={styles.insightContainer}>
        <Text variant="bodyMedium" style={styles.insightText}>
          {averageIntake >= goal 
            ? `🎉 Great job! You're meeting your daily water goal on average.`
            : `💪 You're ${(goal - averageIntake).toFixed(1)}L away from your daily goal. Keep it up!`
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
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
    gap: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    color: colors.text,
  },
  insightContainer: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.lightBlue,
  },
  insightText: {
    color: colors.text,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default WaterIntakeChart;