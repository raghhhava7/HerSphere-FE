import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Surface, Card, Modal, Portal, Button, Chip } from 'react-native-paper';
import { BarChart, LineChart } from 'react-native-chart-kit';
import BaseChart, { getChartConfig, getChartDimensions } from './BaseChart';
import { colors } from '../../utils/theme';

/**
 * Subject Performance Comparison Chart - compares performance across subjects
 * Shows multiple metrics like completion rate, efficiency, study hours
 */
const SubjectPerformanceComparisonChart = ({ 
  data, 
  title = "Subject Performance Comparison",
  metrics = ["completion", "efficiency", "hours"], // Available metrics
  selectedMetric = "completion",
  viewType = "bar", // "bar", "line"
  style = {},
  onSubjectPress = null 
}) => {
  const [currentMetric, setCurrentMetric] = useState(selectedMetric);
  const [currentView, setCurrentView] = useState(viewType);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  // Handle empty or invalid data
  if (!data || !data.subjects || data.subjects.length === 0) {
    return (
      <BaseChart title={title} style={style}>
        <Text variant="bodyMedium" style={{ color: colors.placeholder, textAlign: 'center' }}>
          No subject performance data available
        </Text>
      </BaseChart>
    );
  }

  // Metric configurations
  const metricConfigs = {
    completion: {
      label: 'Completion Rate',
      suffix: '%',
      color: colors.primary,
      getValue: (subject) => subject.completionRate || 0
    },
    efficiency: {
      label: 'Efficiency Score',
      suffix: '%',
      color: colors.secondary,
      getValue: (subject) => subject.efficiency || 0
    },
    hours: {
      label: 'Study Hours',
      suffix: 'h',
      color: colors.accent,
      getValue: (subject) => subject.studyHours || 0
    },
    tasks: {
      label: 'Tasks Completed',
      suffix: '',
      color: colors.success,
      getValue: (subject) => subject.tasksCompleted || 0
    },
    average: {
      label: 'Average Score',
      suffix: '%',
      color: colors.softPurple,
      getValue: (subject) => subject.averageScore || 0
    }
  };

  // Get current metric config
  const currentMetricConfig = metricConfigs[currentMetric] || metricConfigs.completion;

  // Prepare chart data
  const chartLabels = data.subjects.map(subject => subject.shortName || subject.name.substring(0, 8));
  const chartValues = data.subjects.map(subject => currentMetricConfig.getValue(subject));

  const chartData = {
    labels: chartLabels,
    datasets: [{
      data: chartValues,
      color: (opacity = 1) => `${currentMetricConfig.color}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`,
    }]
  };

  const chartConfig = {
    ...getChartConfig(),
    color: (opacity = 1) => `${currentMetricConfig.color}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`,
    barPercentage: 0.6,
    decimalPlaces: currentMetric === 'hours' ? 1 : 0,
    propsForLabels: {
      fontSize: 10,
      fontFamily: 'Oswald-Regular',
    },
  };

  // Handle subject press
  const handleSubjectPress = (data) => {
    const subjectIndex = data.index;
    const subject = data.subjects[subjectIndex];
    setSelectedSubject(subject);
    setShowDetails(true);
    
    if (onSubjectPress) {
      onSubjectPress(subject, subjectIndex);
    }
  };

  // Render metric selector
  const renderMetricSelector = () => (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      style={styles.selectorContainer}
      contentContainerStyle={styles.selectorContent}
    >
      {Object.entries(metricConfigs).map(([key, config]) => (
        <Chip
          key={key}
          selected={currentMetric === key}
          onPress={() => setCurrentMetric(key)}
          style={[
            styles.metricChip,
            currentMetric === key && { backgroundColor: config.color }
          ]}
          textStyle={[
            styles.chipText,
            currentMetric === key && styles.selectedChipText
          ]}
          compact
        >
          {config.label}
        </Chip>
      ))}
    </ScrollView>
  );

  // Render view toggle
  const renderViewToggle = () => (
    <View style={styles.viewToggle}>
      <Button
        mode={currentView === 'bar' ? 'contained' : 'outlined'}
        onPress={() => setCurrentView('bar')}
        style={[styles.toggleButton, currentView === 'bar' && styles.activeToggle]}
        labelStyle={styles.toggleLabel}
        compact
      >
        Bar
      </Button>
      <Button
        mode={currentView === 'line' ? 'contained' : 'outlined'}
        onPress={() => setCurrentView('line')}
        style={[styles.toggleButton, currentView === 'line' && styles.activeToggle]}
        labelStyle={styles.toggleLabel}
        compact
      >
        Line
      </Button>
    </View>
  );

  // Render bar chart
  const renderBarChart = () => (
    <BarChart
      data={chartData}
      width={getChartDimensions().width - 32}
      height={getChartDimensions().height}
      chartConfig={chartConfig}
      style={{
        marginVertical: 8,
        borderRadius: 16,
      }}
      withInnerLines={true}
      withVerticalLabels={true}
      withHorizontalLabels={true}
      fromZero={true}
      showValuesOnTopOfBars={true}
      yAxisSuffix={currentMetricConfig.suffix}
      onDataPointClick={({ index }) => handleSubjectPress({ ...data, index })}
    />
  );

  // Render line chart
  const renderLineChart = () => (
    <LineChart
      data={chartData}
      width={getChartDimensions().width - 32}
      height={getChartDimensions().height}
      chartConfig={{
        ...chartConfig,
        strokeWidth: 3,
        propsForDots: {
          r: "6",
          strokeWidth: "2",
          stroke: currentMetricConfig.color,
          fill: colors.background,
        },
      }}
      style={{
        marginVertical: 8,
        borderRadius: 16,
      }}
      withInnerLines={true}
      withVerticalLabels={true}
      withHorizontalLabels={true}
      withDots={true}
      withShadow={false}
      onDataPointClick={({ index }) => handleSubjectPress({ ...data, index })}
    />
  );

  // Render performance insights
  const renderPerformanceInsights = () => {
    const sortedSubjects = [...data.subjects].sort((a, b) => 
      currentMetricConfig.getValue(b) - currentMetricConfig.getValue(a)
    );
    
    const topPerformer = sortedSubjects[0];
    const bottomPerformer = sortedSubjects[sortedSubjects.length - 1];
    const average = chartValues.reduce((sum, val) => sum + val, 0) / chartValues.length;

    return (
      <View style={styles.insightsContainer}>
        <View style={styles.insightCards}>
          <Card style={styles.insightCard}>
            <Card.Content style={styles.insightContent}>
              <Text variant="bodySmall" style={styles.insightLabel}>Top Performer</Text>
              <Text variant="titleSmall" style={[styles.insightValue, { color: colors.success }]}>
                {topPerformer.shortName || topPerformer.name.substring(0, 8)}
              </Text>
              <Text variant="bodySmall" style={styles.insightSubtext}>
                {currentMetricConfig.getValue(topPerformer)}{currentMetricConfig.suffix}
              </Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.insightCard}>
            <Card.Content style={styles.insightContent}>
              <Text variant="bodySmall" style={styles.insightLabel}>Average</Text>
              <Text variant="titleSmall" style={[styles.insightValue, { color: colors.primary }]}>
                {average.toFixed(1)}{currentMetricConfig.suffix}
              </Text>
              <Text variant="bodySmall" style={styles.insightSubtext}>
                Across all subjects
              </Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.insightCard}>
            <Card.Content style={styles.insightContent}>
              <Text variant="bodySmall" style={styles.insightLabel}>Needs Focus</Text>
              <Text variant="titleSmall" style={[styles.insightValue, { color: colors.error }]}>
                {bottomPerformer.shortName || bottomPerformer.name.substring(0, 8)}
              </Text>
              <Text variant="bodySmall" style={styles.insightSubtext}>
                {currentMetricConfig.getValue(bottomPerformer)}{currentMetricConfig.suffix}
              </Text>
            </Card.Content>
          </Card>
        </View>
      </View>
    );
  };

  return (
    <>
      <BaseChart title={title} style={style}>
        {renderMetricSelector()}
        {renderViewToggle()}
        {currentView === 'bar' ? renderBarChart() : renderLineChart()}
        {renderPerformanceInsights()}
      </BaseChart>

      {/* Subject Details Modal */}
      <Portal>
        <Modal
          visible={showDetails}
          onDismiss={() => setShowDetails(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Surface style={styles.modalContent}>
            <Text variant="titleLarge" style={styles.modalTitle}>
              {selectedSubject?.name}
            </Text>
            
            {selectedSubject && (
              <ScrollView style={styles.detailsContainer}>
                <View style={styles.metricsGrid}>
                  {Object.entries(metricConfigs).map(([key, config]) => (
                    <View key={key} style={styles.metricItem}>
                      <Text variant="headlineSmall" style={[styles.metricValue, { color: config.color }]}>
                        {config.getValue(selectedSubject)}{config.suffix}
                      </Text>
                      <Text variant="bodySmall" style={styles.metricLabel}>
                        {config.label}
                      </Text>
                    </View>
                  ))}
                </View>
                
                {/* Performance breakdown */}
                {selectedSubject.performanceBreakdown && (
                  <View style={styles.breakdownContainer}>
                    <Text variant="titleSmall" style={styles.breakdownTitle}>Performance Breakdown</Text>
                    {Object.entries(selectedSubject.performanceBreakdown).map(([category, value]) => (
                      <View key={category} style={styles.breakdownItem}>
                        <Text variant="bodyMedium" style={styles.breakdownCategory}>
                          {category.charAt(0).toUpperCase() + category.slice(1)}
                        </Text>
                        <Text variant="bodyMedium" style={styles.breakdownValue}>
                          {value}%
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
                
                {/* Recent activities */}
                {selectedSubject.recentActivities && (
                  <View style={styles.activitiesContainer}>
                    <Text variant="titleSmall" style={styles.activitiesTitle}>Recent Activities</Text>
                    {selectedSubject.recentActivities.slice(0, 3).map((activity, index) => (
                      <View key={index} style={styles.activityItem}>
                        <Text variant="bodyMedium" style={styles.activityTitle}>
                          {activity.title}
                        </Text>
                        <Text variant="bodySmall" style={styles.activityDate}>
                          {activity.date} • {activity.duration}min
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
              </ScrollView>
            )}
            
            <Button
              mode="contained"
              onPress={() => setShowDetails(false)}
              style={styles.modalButton}
            >
              Close
            </Button>
          </Surface>
        </Modal>
      </Portal>
    </>
  );
};

const styles = StyleSheet.create({
  selectorContainer: {
    marginBottom: 12,
  },
  selectorContent: {
    paddingHorizontal: 8,
    gap: 8,
  },
  metricChip: {
    backgroundColor: colors.background,
    marginRight: 8,
  },
  chipText: {
    color: colors.text,
    fontSize: 11,
  },
  selectedChipText: {
    color: colors.background,
  },
  viewToggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
    gap: 8,
  },
  toggleButton: {
    minWidth: 60,
  },
  activeToggle: {
    backgroundColor: colors.secondary,
  },
  toggleLabel: {
    fontSize: 12,
  },
  insightsContainer: {
    marginTop: 16,
  },
  insightCards: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  insightCard: {
    flex: 1,
    backgroundColor: colors.background,
  },
  insightContent: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  insightLabel: {
    color: colors.placeholder,
    marginBottom: 4,
  },
  insightValue: {
    fontWeight: 'bold',
    marginBottom: 2,
  },
  insightSubtext: {
    color: colors.placeholder,
    fontSize: 10,
    textAlign: 'center',
  },
  modalContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '95%',
    maxHeight: '80%',
    padding: 20,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  modalTitle: {
    color: colors.text,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  detailsContainer: {
    maxHeight: 400,
    marginBottom: 20,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  metricItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 12,
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
  },
  metricValue: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  metricLabel: {
    color: colors.placeholder,
    textAlign: 'center',
  },
  breakdownContainer: {
    marginBottom: 16,
  },
  breakdownTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  breakdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: colors.background,
    borderRadius: 6,
    marginBottom: 4,
  },
  breakdownCategory: {
    color: colors.text,
    flex: 1,
  },
  breakdownValue: {
    color: colors.secondary,
    fontWeight: 'bold',
  },
  activitiesContainer: {
    marginTop: 16,
  },
  activitiesTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  activityItem: {
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
    marginBottom: 8,
  },
  activityTitle: {
    color: colors.text,
    fontWeight: '500',
    marginBottom: 4,
  },
  activityDate: {
    color: colors.placeholder,
  },
  modalButton: {
    marginTop: 12,
  },
});

export default SubjectPerformanceComparisonChart;