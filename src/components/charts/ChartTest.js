import React from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from 'react-native-paper';
import { TrendChart, ComparisonChart, DistributionChart, ProgressChart } from './index';
import { colors } from '../../utils/theme';

/**
 * Test component to verify chart rendering with sample data
 * This component can be temporarily added to the app for testing
 */
const ChartTest = () => {
  // Sample data for TrendChart
  const trendData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        data: [1.8, 2.2, 1.5, 2.0, 2.5, 1.9, 2.1],
        color: (opacity = 1) => `rgba(255, 107, 138, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  // Sample data for ComparisonChart
  const comparisonData = {
    labels: ['Math', 'Physics', 'Chemistry', 'Biology'],
    datasets: [
      {
        data: [85, 92, 78, 88],
        color: (opacity = 1) => `rgba(138, 158, 255, ${opacity})`,
      },
    ],
  };

  // Sample data for DistributionChart
  const distributionData = [
    { name: 'Study', value: 40, color: colors.primary },
    { name: 'Exercise', value: 20, color: colors.secondary },
    { name: 'Rest', value: 25, color: colors.lightPink },
    { name: 'Other', value: 15, color: colors.paleBlue },
  ];

  // Sample data for ProgressChart
  const progressData = [
    { 
      label: 'Daily Water Goal', 
      progress: 0.85, 
      subtitle: '1.7L / 2.0L' 
    },
    { 
      label: 'Study Hours Goal', 
      progress: 0.6, 
      subtitle: '3.0h / 5.0h' 
    },
    { 
      label: 'Exercise Goal', 
      progress: 0.9, 
      subtitle: '9/10 days this week' 
    },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ padding: 16 }}>
        <Text variant="headlineMedium" style={{ textAlign: 'center', marginBottom: 20 }}>
          Chart Components Test
        </Text>
        
        <TrendChart
          data={trendData}
          title="Water Intake Trend (7 days)"
          metric="water"
        />
        
        <ComparisonChart
          data={comparisonData}
          title="Subject Progress Comparison"
          showValues={true}
        />
        
        <DistributionChart
          data={distributionData}
          title="Daily Time Distribution"
          showLegend={true}
        />
        
        <ProgressChart
          data={progressData}
          title="Goal Progress Tracking"
          showPercentage={true}
        />
      </View>
    </ScrollView>
  );
};

export default ChartTest;