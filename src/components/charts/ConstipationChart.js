import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Surface, Card } from 'react-native-paper';
import { BarChart } from 'react-native-chart-kit';
import BaseChart, { getChartConfig, getChartDimensions } from './BaseChart';
import { colors } from '../../utils/theme';

/**
 * Constipation status visualization component
 * Shows bowel movement frequency and patterns
 */
const ConstipationChart = ({ 
  data, 
  timeRange = '30d',
  style = {} 
}) => {
  // Handle empty or invalid data
  if (!data || !data.daily || data.daily.length === 0) {
    return (
      <BaseChart title="Digestive Health" style={style}>
        <View style={styles.emptyState}>
          <Text variant="bodyMedium" style={styles.emptyText}>
            🚽 No digestive health data available
          </Text>
          <Text variant="bodySmall" style={styles.emptySubtext}>
            Start logging your bowel movements to track patterns
          </Text>
        </View>
      </BaseChart>
    );
  }

  // Prepare weekly frequency data
  const weeklyData = [];
  const weeks = Math.ceil(data.daily.length / 7);
  
  for (let i = 0; i < weeks; i++) {
    const weekStart = i * 7;
    const weekEnd = Math.min(weekStart + 7, data.daily.length);
    const weekData = data.daily.slice(weekStart, weekEnd);
    const weeklyCount = weekData.reduce((sum, day) => sum + (day.bowelMovements || 0), 0);
    weeklyData.push(weeklyCount);
  }

  const chartData = {
    labels: weeklyData.map((_, index) => `Week ${index + 1}`),
    datasets: [
      {
        data: weeklyData,
        colors: weeklyData.map(count => {
          if (count >= 7) return (opacity = 1) => `rgba(76, 175, 80, ${opacity})`; // Green - healthy
          if (count >= 3) return (opacity = 1) => `rgba(255, 193, 7, ${opacity})`; // Yellow - moderate
          return (opacity = 1) => `rgba(244, 67, 54, ${opacity})`; // Red - concerning
        }),
      },
    ],
  };

  const chartConfig = {
    ...getChartConfig(),
    decimalPlaces: 0,
  };

  // Calculate statistics
  const totalMovements = data.daily.reduce((sum, day) => sum + (day.bowelMovements || 0), 0);
  const averagePerDay = totalMovements / data.daily.length;
  const averagePerWeek = averagePerDay * 7;
  const healthyDays = data.daily.filter(day => (day.bowelMovements || 0) >= 1).length;
  const healthyPercentage = (healthyDays / data.daily.length) * 100;

  // Get health status
  const getHealthStatus = () => {
    if (averagePerWeek >= 7) return { status: 'Excellent', color: colors.success };
    if (averagePerWeek >= 3) return { status: 'Good', color: colors.warning };
    return { status: 'Needs Attention', color: colors.error };
  };

  const healthStatus = getHealthStatus();

  // Get recent pattern
  const getRecentPattern = () => {
    const recent7Days = data.daily.slice(-7);
    const recentCount = recent7Days.reduce((sum, day) => sum + (day.bowelMovements || 0), 0);
    
    if (recentCount >= 7) return 'Regular pattern maintained';
    if (recentCount >= 3) return 'Moderate frequency';
    return 'Low frequency - consider dietary changes';
  };

  return (
    <BaseChart title="Digestive Health" style={style}>
      {/* Health Status */}
      <Surface style={styles.statusContainer}>
        <Text variant="titleMedium" style={styles.statusTitle}>
          Current Status
        </Text>
        <Text variant="headlineMedium" style={[styles.statusValue, { color: healthStatus.color }]}>
          {healthStatus.status}
        </Text>
        <Text variant="bodyMedium" style={styles.statusSubtext}>
          {getRecentPattern()}
        </Text>
      </Surface>

      {/* Statistics */}
      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.primary }]}>
              {averagePerWeek.toFixed(1)}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Weekly Average
            </Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: healthyPercentage >= 70 ? colors.success : colors.warning }]}>
              {healthyPercentage.toFixed(0)}%
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Healthy Days
            </Text>
          </Card.Content>
        </Card>
      </View>

      {/* Weekly Frequency Chart */}
      <BarChart
        data={chartData}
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

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#4CAF50' }]} />
          <Text variant="bodySmall" style={styles.legendText}>Healthy (7+/week)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#FFC107' }]} />
          <Text variant="bodySmall" style={styles.legendText}>Moderate (3-6/week)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#F44336' }]} />
          <Text variant="bodySmall" style={styles.legendText}>Low (&lt;3/week)</Text>
        </View>
      </View>

      {/* Health Tips */}
      <Surface style={styles.tipsContainer}>
        <Text variant="titleMedium" style={styles.tipsTitle}>
          💡 Health Tips
        </Text>
        <View style={styles.tipsList}>
          <Text variant="bodySmall" style={styles.tipText}>
            • Aim for 1-3 bowel movements per day
          </Text>
          <Text variant="bodySmall" style={styles.tipText}>
            • Increase fiber intake with fruits and vegetables
          </Text>
          <Text variant="bodySmall" style={styles.tipText}>
            • Stay hydrated with plenty of water
          </Text>
          <Text variant="bodySmall" style={styles.tipText}>
            • Regular exercise helps maintain regularity
          </Text>
        </View>
      </Surface>

      {/* Insights */}
      <Surface style={styles.insightContainer}>
        <Text variant="bodyMedium" style={styles.insightText}>
          {averagePerWeek >= 7
            ? `🎉 Great job! Your digestive health is on track with regular patterns.`
            : averagePerWeek >= 3
            ? `💪 You're doing okay, but try to increase fiber and water intake for better regularity.`
            : `⚠️ Consider consulting a healthcare provider about your digestive patterns.`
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
  statusContainer: {
    alignItems: 'center',
    marginBottom: 16,
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 12,
  },
  statusTitle: {
    color: colors.text,
    marginBottom: 8,
  },
  statusValue: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statusSubtext: {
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
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 12,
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
    fontSize: 11,
  },
  tipsContainer: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  tipsTitle: {
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  tipsList: {
    gap: 4,
  },
  tipText: {
    color: colors.text,
    lineHeight: 16,
  },
  insightContainer: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.lightGreen,
  },
  insightText: {
    color: colors.text,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default ConstipationChart;