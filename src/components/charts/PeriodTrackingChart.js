import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Surface, Card, Chip } from 'react-native-paper';
import { LineChart } from 'react-native-chart-kit';
import BaseChart, { getChartConfig, getChartDimensions } from './BaseChart';
import { colors } from '../../utils/theme';

/**
 * Period tracking visualization component
 * Shows menstrual cycle patterns, symptoms, and predictions
 */
const PeriodTrackingChart = ({ 
  data, 
  timeRange = '90d',
  style = {} 
}) => {
  // Handle empty or invalid data
  if (!data || !data.cycles || data.cycles.length === 0) {
    return (
      <BaseChart title="Period Tracking" style={style}>
        <View style={styles.emptyState}>
          <Text variant="bodyMedium" style={styles.emptyText}>
            🌸 No period tracking data available
          </Text>
          <Text variant="bodySmall" style={styles.emptySubtext}>
            Start logging your cycle to track patterns and predictions
          </Text>
        </View>
      </BaseChart>
    );
  }

  // Prepare cycle length chart data
  const cycleLengthData = {
    labels: data.cycles.map((cycle, index) => `Cycle ${index + 1}`),
    datasets: [
      {
        data: data.cycles.map(cycle => cycle.length),
        color: (opacity = 1) => `rgba(255, 20, 147, ${opacity})`, // Deep pink for periods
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
      stroke: '#FF1493',
      fill: '#FF1493',
    },
  };

  // Calculate statistics
  const averageCycleLength = data.cycles.reduce((sum, cycle) => sum + cycle.length, 0) / data.cycles.length;
  const lastCycle = data.cycles[data.cycles.length - 1];
  const nextPredictedDate = lastCycle ? new Date(new Date(lastCycle.startDate).getTime() + (averageCycleLength * 24 * 60 * 60 * 1000)) : null;
  
  // Days until next period
  const daysUntilNext = nextPredictedDate ? Math.ceil((nextPredictedDate - new Date()) / (24 * 60 * 60 * 1000)) : null;

  // Get current cycle phase
  const getCurrentPhase = () => {
    if (!lastCycle) return 'Unknown';
    const daysSinceStart = Math.floor((new Date() - new Date(lastCycle.startDate)) / (24 * 60 * 60 * 1000));
    
    if (daysSinceStart <= 5) return 'Menstrual';
    if (daysSinceStart <= 13) return 'Follicular';
    if (daysSinceStart <= 15) return 'Ovulation';
    return 'Luteal';
  };

  const currentPhase = getCurrentPhase();
  const phaseColors = {
    'Menstrual': '#FF1493',
    'Follicular': '#FF69B4',
    'Ovulation': '#FFB6C1',
    'Luteal': '#DDA0DD',
    'Unknown': colors.placeholder,
  };

  return (
    <BaseChart title="Period Tracking" style={style}>
      {/* Current Status */}
      <View style={styles.statusContainer}>
        <Card style={styles.statusCard}>
          <Card.Content style={styles.statusContent}>
            <Text variant="titleMedium" style={styles.statusTitle}>
              Current Phase
            </Text>
            <Chip 
              style={[styles.phaseChip, { backgroundColor: phaseColors[currentPhase] }]}
              textStyle={styles.phaseText}
            >
              {currentPhase}
            </Chip>
          </Card.Content>
        </Card>

        {daysUntilNext !== null && (
          <Card style={styles.statusCard}>
            <Card.Content style={styles.statusContent}>
              <Text variant="titleMedium" style={styles.statusTitle}>
                Next Period
              </Text>
              <Text variant="headlineSmall" style={[styles.statusValue, { color: '#FF1493' }]}>
                {daysUntilNext > 0 ? `${daysUntilNext} days` : 'Due now'}
              </Text>
            </Card.Content>
          </Card>
        )}
      </View>

      {/* Statistics */}
      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: '#FF1493' }]}>
              {averageCycleLength.toFixed(0)}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Avg Cycle Length
            </Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.secondary }]}>
              {data.cycles.length}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Cycles Tracked
            </Text>
          </Card.Content>
        </Card>
      </View>

      {/* Cycle Length Chart */}
      <LineChart
        data={cycleLengthData}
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
        fromZero={false}
      />

      {/* Symptoms Summary */}
      {data.commonSymptoms && data.commonSymptoms.length > 0 && (
        <Surface style={styles.symptomsContainer}>
          <Text variant="titleMedium" style={styles.symptomsTitle}>
            Common Symptoms
          </Text>
          <View style={styles.symptomsChips}>
            {data.commonSymptoms.map((symptom, index) => (
              <Chip 
                key={index}
                style={styles.symptomChip}
                textStyle={styles.symptomText}
              >
                {symptom}
              </Chip>
            ))}
          </View>
        </Surface>
      )}

      {/* Insights */}
      <Surface style={styles.insightContainer}>
        <Text variant="bodyMedium" style={styles.insightText}>
          {averageCycleLength >= 21 && averageCycleLength <= 35
            ? `✅ Your cycle length is within the normal range (21-35 days).`
            : `⚠️ Your cycle length may be irregular. Consider consulting a healthcare provider.`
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 12,
  },
  statusCard: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  statusContent: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  statusTitle: {
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  phaseChip: {
    marginTop: 4,
  },
  phaseText: {
    color: colors.background,
    fontWeight: 'bold',
  },
  statusValue: {
    fontWeight: 'bold',
    textAlign: 'center',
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
  symptomsContainer: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  symptomsTitle: {
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  symptomsChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  symptomChip: {
    backgroundColor: colors.lightPink,
    marginBottom: 4,
  },
  symptomText: {
    color: colors.text,
    fontSize: 12,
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

export default PeriodTrackingChart;