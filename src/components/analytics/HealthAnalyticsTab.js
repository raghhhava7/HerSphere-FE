import React from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Text, Surface, Card } from 'react-native-paper';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { colors, commonStyles } from '../../utils/theme';

const { width: screenWidth } = Dimensions.get('window');

const HealthAnalyticsTab = () => {
  // Real-time data (starts empty, will be populated as user uses the app)
  const waterData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      data: [0, 0, 0, 0, 0, 0, 0], // Real data will come from user's water tracking
      color: (opacity = 1) => `rgba(81, 149, 72, ${opacity})`,
      strokeWidth: 2
    }]
  };

  const exerciseData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      data: [0, 0, 0, 0, 0, 0, 0], // Real data will come from user's exercise log
      color: (opacity = 1) => `rgba(255, 107, 107, ${opacity})`,
      strokeWidth: 2
    }]
  };

  const chartConfig = {
    backgroundColor: colors.surface,
    backgroundGradientFrom: colors.surface,
    backgroundGradientTo: colors.surface,
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(81, 149, 72, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16
    },
    propsForDots: {
      r: "4",
      strokeWidth: "2",
      stroke: colors.primary
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Health Metrics Overview */}
      <Surface style={styles.overviewContainer}>
        <Text variant="titleLarge" style={styles.sectionTitle}>
          Health Overview
        </Text>
        
        <View style={styles.metricsRow}>
          <Card style={styles.metricCard}>
            <Card.Content style={styles.metricContent}>
              <Text variant="headlineSmall" style={[styles.metricValue, { color: colors.primary }]}>
                0L
              </Text>
              <Text variant="bodySmall" style={styles.metricLabel}>
                Water Today
              </Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.metricCard}>
            <Card.Content style={styles.metricContent}>
              <Text variant="headlineSmall" style={[styles.metricValue, { color: colors.secondary }]}>
                0
              </Text>
              <Text variant="bodySmall" style={styles.metricLabel}>
                Exercises Today
              </Text>
            </Card.Content>
          </Card>
        </View>
      </Surface>

      {/* Water Intake Chart */}
      <Surface style={styles.chartContainer}>
        <Text variant="titleMedium" style={styles.chartTitle}>
          Water Intake (Weekly)
        </Text>
        <LineChart
          data={waterData}
          width={screenWidth - 64}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
        />
        <Text style={styles.chartNote}>
          Track your daily water intake to see progress here
        </Text>
      </Surface>

      {/* Exercise Chart */}
      <Surface style={styles.chartContainer}>
        <Text variant="titleMedium" style={styles.chartTitle}>
          Exercise Sessions (Weekly)
        </Text>
        <BarChart
          data={exerciseData}
          width={screenWidth - 64}
          height={220}
          chartConfig={{
            ...chartConfig,
            color: (opacity = 1) => `rgba(255, 107, 107, ${opacity})`,
          }}
          style={styles.chart}
        />
        <Text style={styles.chartNote}>
          Log your exercises to see activity patterns here
        </Text>
      </Surface>

      {/* Health Tracking Status */}
      <Surface style={styles.statusContainer}>
        <Text variant="titleMedium" style={styles.statusTitle}>
          Health Tracking Status
        </Text>
        
        <View style={styles.statusGrid}>
          <Card style={styles.statusCard}>
            <Card.Content style={styles.statusContent}>
              <Text style={styles.statusIcon}>💧</Text>
              <Text style={styles.statusLabel}>Water Tracking</Text>
              <Text style={styles.statusValue}>Not Started</Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.statusCard}>
            <Card.Content style={styles.statusContent}>
              <Text style={styles.statusIcon}>💪</Text>
              <Text style={styles.statusLabel}>Exercise Log</Text>
              <Text style={styles.statusValue}>Not Started</Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.statusCard}>
            <Card.Content style={styles.statusContent}>
              <Text style={styles.statusIcon}>🩸</Text>
              <Text style={styles.statusLabel}>Period Tracker</Text>
              <Text style={styles.statusValue}>Not Started</Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.statusCard}>
            <Card.Content style={styles.statusContent}>
              <Text style={styles.statusIcon}>🧘‍♀️</Text>
              <Text style={styles.statusLabel}>Kriya Practice</Text>
              <Text style={styles.statusValue}>Not Started</Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.statusCard}>
            <Card.Content style={styles.statusContent}>
              <Text style={styles.statusIcon}>⌨️</Text>
              <Text style={styles.statusLabel}>Typing Practice</Text>
              <Text style={styles.statusValue}>Not Started</Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.statusCard}>
            <Card.Content style={styles.statusContent}>
              <Text style={styles.statusIcon}>📄</Text>
              <Text style={styles.statusLabel}>Health Docs</Text>
              <Text style={styles.statusValue}>0 Uploaded</Text>
            </Card.Content>
          </Card>
        </View>
      </Surface>

      {/* Getting Started */}
      <Surface style={styles.gettingStartedContainer}>
        <Text variant="titleMedium" style={styles.gettingStartedTitle}>
          🚀 Getting Started
        </Text>
        <Text style={styles.gettingStartedText}>
          Start using the health tracking features to see your analytics here:
        </Text>
        <View style={styles.stepsList}>
          <Text style={styles.stepText}>• Track your daily water intake</Text>
          <Text style={styles.stepText}>• Log your exercise activities</Text>
          <Text style={styles.stepText}>• Record period cycles and symptoms</Text>
          <Text style={styles.stepText}>• Practice Kriya meditation daily</Text>
          <Text style={styles.stepText}>• Track typing practice sessions</Text>
          <Text style={styles.stepText}>• Upload health documents</Text>
        </View>
      </Surface>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overviewContainer: {
    margin: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  sectionTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
    fontFamily: 'Oswald-Medium',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    backgroundColor: colors.background,
  },
  metricContent: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  metricValue: {
    fontWeight: 'bold',
    marginBottom: 4,
    fontFamily: 'Oswald-Bold',
  },
  metricLabel: {
    color: colors.placeholder,
    textAlign: 'center',
    fontFamily: 'Oswald-Regular',
  },
  chartContainer: {
    margin: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  chartTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
    fontFamily: 'Oswald-Medium',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  chartNote: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
    fontFamily: 'Oswald-Regular',
  },
  statusContainer: {
    margin: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  statusTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
    fontFamily: 'Oswald-Medium',
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  statusCard: {
    width: '48%',
    backgroundColor: colors.background,
    marginBottom: 8,
  },
  statusContent: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  statusIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 12,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 4,
    fontFamily: 'Oswald-Regular',
  },
  statusValue: {
    fontSize: 10,
    color: colors.placeholder,
    textAlign: 'center',
    fontFamily: 'Oswald-Regular',
  },
  gettingStartedContainer: {
    margin: 16,
    marginTop: 8,
    marginBottom: 32,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  gettingStartedTitle: {
    color: colors.primary,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
    fontFamily: 'Oswald-Medium',
  },
  gettingStartedText: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 16,
    fontFamily: 'Oswald-Regular',
  },
  stepsList: {
    paddingLeft: 8,
  },
  stepText: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Regular',
  },
});

export default HealthAnalyticsTab;