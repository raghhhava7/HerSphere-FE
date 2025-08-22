import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Surface, Card, SegmentedButtons, Chip } from 'react-native-paper';
import { BarChart } from 'react-native-chart-kit';
import BaseChart, { getChartConfig, getChartDimensions } from './BaseChart';
import { colors } from '../../utils/theme';

/**
 * Health metrics comparison component
 * Shows current vs previous period comparisons with visual indicators
 */
const HealthMetricsComparison = ({ 
  data, 
  timeRange = '30d',
  style = {} 
}) => {
  const [selectedMetric, setSelectedMetric] = useState('all'); // 'all', 'water', 'exercise', 'wellness'

  // Handle empty or invalid data
  if (!data || !data.comparisons || data.comparisons.length === 0) {
    return (
      <BaseChart title="Health Metrics Comparison" style={style}>
        <View style={styles.emptyState}>
          <Text variant="bodyMedium" style={styles.emptyText}>
            📊 Insufficient data for comparison
          </Text>
          <Text variant="bodySmall" style={styles.emptySubtext}>
            Need at least two periods of data to show comparisons
          </Text>
        </View>
      </BaseChart>
    );
  }

  // Filter comparisons based on selected metric
  const filteredComparisons = selectedMetric === 'all' 
    ? data.comparisons 
    : data.comparisons.filter(comp => comp.category === selectedMetric);

  // Prepare chart data for comparison
  const chartData = {
    labels: filteredComparisons.map(comp => comp.name),
    datasets: [
      {
        data: filteredComparisons.map(comp => comp.currentValue),
        color: (opacity = 1) => `rgba(54, 162, 235, ${opacity})`, // Blue for current
        name: 'Current Period',
      },
      {
        data: filteredComparisons.map(comp => comp.previousValue),
        color: (opacity = 1) => `rgba(255, 99, 132, ${opacity})`, // Red for previous
        name: 'Previous Period',
      },
    ],
  };

  const chartConfig = {
    ...getChartConfig(),
    decimalPlaces: 1,
    barPercentage: 0.7,
    categoryPercentage: 0.8,
  };

  // Get improvement indicator
  const getImprovementIndicator = (current, previous, higherIsBetter = true) => {
    const change = current - previous;
    const percentChange = previous !== 0 ? (change / previous) * 100 : 0;
    
    const isImprovement = higherIsBetter ? change > 0 : change < 0;
    const color = isImprovement ? colors.success : change < 0 ? colors.error : colors.placeholder;
    const icon = change > 0 ? '↗️' : change < 0 ? '↘️' : '➡️';
    
    return {
      icon,
      color,
      percentChange: Math.abs(percentChange),
      isImprovement,
      change: Math.abs(change),
    };
  };

  // Get time range label
  const getTimeRangeLabel = () => {
    switch (timeRange) {
      case '7d': return 'This Week vs Last Week';
      case '30d': return 'This Month vs Last Month';
      case '90d': return 'Last 3 Months vs Previous 3 Months';
      default: return 'Current vs Previous Period';
    }
  };

  return (
    <BaseChart title="Health Metrics Comparison" style={style}>
      {/* Period Indicator */}
      <Surface style={styles.periodContainer}>
        <Text variant="titleMedium" style={styles.periodTitle}>
          {getTimeRangeLabel()}
        </Text>
        <Text variant="bodySmall" style={styles.periodSubtext}>
          Comparing your progress across time periods
        </Text>
      </Surface>

      {/* Metric Filter */}
      <SegmentedButtons
        value={selectedMetric}
        onValueChange={setSelectedMetric}
        buttons={[
          {
            value: 'all',
            label: 'All',
            icon: 'view-dashboard',
          },
          {
            value: 'water',
            label: 'Hydration',
            icon: 'water',
          },
          {
            value: 'exercise',
            label: 'Exercise',
            icon: 'run',
          },
          {
            value: 'wellness',
            label: 'Wellness',
            icon: 'heart',
          },
        ]}
        style={styles.segmentedButtons}
      />

      {/* Comparison Chart */}
      {filteredComparisons.length > 0 && (
        <BarChart
          data={chartData}
          width={getChartDimensions().width - 32}
          height={220}
          chartConfig={chartConfig}
          style={styles.chart}
          withInnerLines={false}
          withOuterLines={false}
          withVerticalLabels={true}
          withHorizontalLabels={true}
          fromZero={true}
          showValuesOnTopOfBars={false}
        />
      )}

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#36A2EB' }]} />
          <Text variant="bodySmall" style={styles.legendText}>Current Period</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#FF6384' }]} />
          <Text variant="bodySmall" style={styles.legendText}>Previous Period</Text>
        </View>
      </View>

      {/* Detailed Comparisons */}
      <View style={styles.comparisonsContainer}>
        {filteredComparisons.map((comparison, index) => {
          const indicator = getImprovementIndicator(
            comparison.currentValue, 
            comparison.previousValue, 
            comparison.higherIsBetter
          );
          
          return (
            <Card key={index} style={styles.comparisonCard}>
              <Card.Content style={styles.comparisonContent}>
                <View style={styles.comparisonHeader}>
                  <Text variant="titleMedium" style={styles.comparisonTitle}>
                    {comparison.name}
                  </Text>
                  <Chip 
                    style={[
                      styles.changeChip, 
                      { backgroundColor: indicator.isImprovement ? colors.lightGreen : colors.lightPink }
                    ]}
                    textStyle={[styles.changeText, { color: indicator.color }]}
                  >
                    {indicator.icon} {indicator.percentChange.toFixed(1)}%
                  </Chip>
                </View>
                
                <View style={styles.comparisonValues}>
                  <View style={styles.valueContainer}>
                    <Text variant="bodySmall" style={styles.valueLabel}>
                      Current
                    </Text>
                    <Text variant="headlineSmall" style={[styles.valueText, { color: '#36A2EB' }]}>
                      {comparison.currentValue.toFixed(1)} {comparison.unit}
                    </Text>
                  </View>
                  
                  <View style={styles.valueContainer}>
                    <Text variant="bodySmall" style={styles.valueLabel}>
                      Previous
                    </Text>
                    <Text variant="headlineSmall" style={[styles.valueText, { color: '#FF6384' }]}>
                      {comparison.previousValue.toFixed(1)} {comparison.unit}
                    </Text>
                  </View>
                  
                  <View style={styles.valueContainer}>
                    <Text variant="bodySmall" style={styles.valueLabel}>
                      Change
                    </Text>
                    <Text variant="headlineSmall" style={[styles.valueText, { color: indicator.color }]}>
                      {indicator.change > 0 ? '+' : ''}{indicator.change.toFixed(1)} {comparison.unit}
                    </Text>
                  </View>
                </View>

                {/* Insight for this metric */}
                <Surface style={styles.metricInsight}>
                  <Text variant="bodySmall" style={styles.insightText}>
                    {comparison.insight || 
                      (indicator.isImprovement 
                        ? `Great improvement in ${comparison.name.toLowerCase()}!`
                        : `Consider focusing more on ${comparison.name.toLowerCase()}.`
                      )
                    }
                  </Text>
                </Surface>
              </Card.Content>
            </Card>
          );
        })}
      </View>

      {/* Overall Summary */}
      <Surface style={styles.summaryContainer}>
        <Text variant="titleMedium" style={styles.summaryTitle}>
          📈 Overall Progress Summary
        </Text>
        
        {(() => {
          const improvements = filteredComparisons.filter(comp => {
            const change = comp.currentValue - comp.previousValue;
            return comp.higherIsBetter ? change > 0 : change < 0;
          }).length;
          
          const total = filteredComparisons.length;
          const improvementRate = total > 0 ? (improvements / total) * 100 : 0;
          
          return (
            <View style={styles.summaryContent}>
              <Text variant="bodyMedium" style={styles.summaryText}>
                You've improved in {improvements} out of {total} metrics ({improvementRate.toFixed(0)}%)
              </Text>
              
              <Text variant="bodySmall" style={styles.summarySubtext}>
                {improvementRate >= 70 
                  ? "🎉 Excellent progress! Keep up the great work!"
                  : improvementRate >= 50
                  ? "👍 Good progress! Focus on areas that need improvement."
                  : "💪 There's room for improvement. Stay consistent with your health goals."
                }
              </Text>
            </View>
          );
        })()}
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
  periodContainer: {
    alignItems: 'center',
    marginBottom: 16,
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: 8,
  },
  periodTitle: {
    color: colors.text,
    marginBottom: 4,
  },
  periodSubtext: {
    color: colors.placeholder,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  segmentedButtons: {
    marginBottom: 16,
    backgroundColor: colors.surface,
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
  comparisonsContainer: {
    marginTop: 16,
    gap: 12,
  },
  comparisonCard: {
    backgroundColor: colors.surface,
  },
  comparisonContent: {
    paddingVertical: 12,
  },
  comparisonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  comparisonTitle: {
    color: colors.text,
    flex: 1,
  },
  changeChip: {
    marginLeft: 8,
  },
  changeText: {
    fontWeight: 'bold',
    fontSize: 12,
  },
  comparisonValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  valueContainer: {
    alignItems: 'center',
    flex: 1,
  },
  valueLabel: {
    color: colors.placeholder,
    marginBottom: 4,
  },
  valueText: {
    fontWeight: 'bold',
    textAlign: 'center',
  },
  metricInsight: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: colors.lightBlue,
  },
  insightText: {
    color: colors.text,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  summaryContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 12,
  },
  summaryTitle: {
    color: colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  summaryContent: {
    alignItems: 'center',
  },
  summaryText: {
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  summarySubtext: {
    color: colors.placeholder,
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 18,
  },
});

export default HealthMetricsComparison;