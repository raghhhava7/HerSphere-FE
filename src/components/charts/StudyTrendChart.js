import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Surface, Card, Modal, Portal, Button, Chip } from 'react-native-paper';
import { LineChart, BarChart } from 'react-native-chart-kit';
import BaseChart, { getChartConfig, getChartDimensions } from './BaseChart';
import { colors } from '../../utils/theme';

/**
 * Study Trend Chart - shows weekly and monthly study trends
 * Displays study patterns over time with trend analysis
 */
const StudyTrendChart = ({ 
  data, 
  title = "Study Trends",
  timeRange = "month", // "week", "month", "quarter"
  viewType = "line", // "line", "bar"
  showTrendLine = true,
  style = {},
  onPeriodPress = null 
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [currentTimeRange, setCurrentTimeRange] = useState(timeRange);
  const [currentView, setCurrentView] = useState(viewType);

  // Handle empty or invalid data
  if (!data || !data.trendData || data.trendData.length === 0) {
    return (
      <BaseChart title={title} style={style}>
        <Text variant="bodyMedium" style={{ color: colors.placeholder, textAlign: 'center' }}>
          No study trend data available
        </Text>
      </BaseChart>
    );
  }

  // Filter data based on selected time range
  const filteredData = data.trendData.filter(item => {
    const itemDate = new Date(item.date);
    const now = new Date();
    const daysAgo = (now - itemDate) / (1000 * 60 * 60 * 24);
    
    switch (currentTimeRange) {
      case 'week':
        return daysAgo <= 7;
      case 'month':
        return daysAgo <= 30;
      case 'quarter':
        return daysAgo <= 90;
      default:
        return true;
    }
  });

  // Prepare chart labels
  const chartLabels = filteredData.map(item => {
    const date = new Date(item.date);
    switch (currentTimeRange) {
      case 'week':
        return date.toLocaleDateString('en-US', { weekday: 'short' });
      case 'month':
        return date.getDate().toString();
      case 'quarter':
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      default:
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  });

  // Calculate trend line using linear regression
  const calculateTrendLine = (values) => {
    const n = values.length;
    if (n < 2) return values;
    
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((sum, val) => sum + val, 0);
    const sumXY = values.reduce((sum, val, index) => sum + (index * val), 0);
    const sumXX = (n * (n - 1) * (2 * n - 1)) / 6;
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    return values.map((_, index) => Math.max(0, slope * index + intercept));
  };

  // Prepare chart data
  const studyHoursData = filteredData.map(item => item.studyHours || 0);
  const tasksData = filteredData.map(item => item.tasksCompleted || 0);
  
  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        data: studyHoursData,
        color: (opacity = 1) => `rgba(138, 158, 255, ${opacity})`,
        strokeWidth: 3,
      },
      ...(showTrendLine ? [{
        data: calculateTrendLine(studyHoursData),
        color: (opacity = 1) => `rgba(255, 107, 138, ${opacity * 0.6})`,
        strokeWidth: 2,
        withDots: false,
      }] : [])
    ]
  };

  const chartConfig = {
    ...getChartConfig(),
    color: (opacity = 1) => `rgba(138, 158, 255, ${opacity})`,
    strokeWidth: 3,
    propsForDots: {
      r: "5",
      strokeWidth: "2",
      stroke: colors.secondary,
      fill: colors.background,
    },
    propsForLabels: {
      fontSize: 10,
      fontFamily: 'Oswald-Regular',
    },
  };

  // Handle period press
  const handlePeriodPress = (data) => {
    const periodIndex = data.index;
    const period = filteredData[periodIndex];
    setSelectedPeriod(period);
    setShowDetails(true);
    
    if (onPeriodPress) {
      onPeriodPress(period);
    }
  };

  // Render time range selector
  const renderTimeRangeSelector = () => (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      style={styles.selectorContainer}
      contentContainerStyle={styles.selectorContent}
    >
      {[
        { key: 'week', label: 'Week' },
        { key: 'month', label: 'Month' },
        { key: 'quarter', label: 'Quarter' }
      ].map((range) => (
        <Chip
          key={range.key}
          selected={currentTimeRange === range.key}
          onPress={() => setCurrentTimeRange(range.key)}
          style={[
            styles.selectorChip,
            currentTimeRange === range.key && styles.selectedChip
          ]}
          textStyle={[
            styles.chipText,
            currentTimeRange === range.key && styles.selectedChipText
          ]}
          compact
        >
          {range.label}
        </Chip>
      ))}
    </ScrollView>
  );

  // Render view toggle
  const renderViewToggle = () => (
    <View style={styles.viewToggle}>
      <Button
        mode={currentView === 'line' ? 'contained' : 'outlined'}
        onPress={() => setCurrentView('line')}
        style={[styles.toggleButton, currentView === 'line' && styles.activeToggle]}
        labelStyle={styles.toggleLabel}
        compact
      >
        Line
      </Button>
      <Button
        mode={currentView === 'bar' ? 'contained' : 'outlined'}
        onPress={() => setCurrentView('bar')}
        style={[styles.toggleButton, currentView === 'bar' && styles.activeToggle]}
        labelStyle={styles.toggleLabel}
        compact
      >
        Bar
      </Button>
    </View>
  );

  // Render line chart
  const renderLineChart = () => (
    <LineChart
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
      withDots={true}
      withShadow={false}
      onDataPointClick={handlePeriodPress}
    />
  );

  // Render bar chart
  const renderBarChart = () => (
    <BarChart
      data={{
        labels: chartLabels,
        datasets: [{ data: studyHoursData }]
      }}
      width={getChartDimensions().width - 32}
      height={getChartDimensions().height}
      chartConfig={{
        ...chartConfig,
        barPercentage: 0.6,
      }}
      style={{
        marginVertical: 8,
        borderRadius: 16,
      }}
      withInnerLines={true}
      withVerticalLabels={true}
      withHorizontalLabels={true}
      fromZero={true}
      showValuesOnTopOfBars={true}
      yAxisSuffix="h"
      onDataPointClick={handlePeriodPress}
    />
  );

  // Render trend analysis
  const renderTrendAnalysis = () => {
    const totalHours = studyHoursData.reduce((sum, hours) => sum + hours, 0);
    const averageHours = totalHours / studyHoursData.length;
    const totalTasks = tasksData.reduce((sum, tasks) => sum + tasks, 0);
    
    // Calculate trend direction
    const firstHalf = studyHoursData.slice(0, Math.floor(studyHoursData.length / 2));
    const secondHalf = studyHoursData.slice(Math.floor(studyHoursData.length / 2));
    const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;
    const trendDirection = secondAvg > firstAvg ? 'increasing' : secondAvg < firstAvg ? 'decreasing' : 'stable';
    const trendPercentage = Math.abs(((secondAvg - firstAvg) / firstAvg) * 100).toFixed(1);

    return (
      <View style={styles.trendContainer}>
        <View style={styles.trendCards}>
          <Card style={styles.trendCard}>
            <Card.Content style={styles.trendContent}>
              <Text variant="headlineSmall" style={[styles.trendValue, { color: colors.primary }]}>
                {totalHours.toFixed(1)}h
              </Text>
              <Text variant="bodySmall" style={styles.trendLabel}>
                Total Hours
              </Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.trendCard}>
            <Card.Content style={styles.trendContent}>
              <Text variant="headlineSmall" style={[styles.trendValue, { color: colors.secondary }]}>
                {averageHours.toFixed(1)}h
              </Text>
              <Text variant="bodySmall" style={styles.trendLabel}>
                Daily Average
              </Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.trendCard}>
            <Card.Content style={styles.trendContent}>
              <Text variant="headlineSmall" style={[styles.trendValue, { color: colors.accent }]}>
                {totalTasks}
              </Text>
              <Text variant="bodySmall" style={styles.trendLabel}>
                Total Tasks
              </Text>
            </Card.Content>
          </Card>
        </View>
        
        <Surface style={styles.trendInsight}>
          <Text variant="bodyMedium" style={styles.trendInsightText}>
            📈 Study hours are {trendDirection} by {trendPercentage}% compared to the first half of this period
          </Text>
        </Surface>
      </View>
    );
  };

  return (
    <>
      <BaseChart title={title} style={style}>
        {renderTimeRangeSelector()}
        {renderViewToggle()}
        {currentView === 'line' ? renderLineChart() : renderBarChart()}
        {renderTrendAnalysis()}
      </BaseChart>

      {/* Period Details Modal */}
      <Portal>
        <Modal
          visible={showDetails}
          onDismiss={() => setShowDetails(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Surface style={styles.modalContent}>
            <Text variant="titleLarge" style={styles.modalTitle}>
              {selectedPeriod && new Date(selectedPeriod.date).toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </Text>
            
            {selectedPeriod && (
              <ScrollView style={styles.detailsContainer}>
                <View style={styles.periodStats}>
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.primary }]}>
                      {selectedPeriod.studyHours || 0}h
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Study Hours</Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.secondary }]}>
                      {selectedPeriod.tasksCompleted || 0}
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Tasks Completed</Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.accent }]}>
                      {selectedPeriod.efficiency || 0}%
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Efficiency</Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.success }]}>
                      {selectedPeriod.subjects?.length || 0}
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Active Subjects</Text>
                  </View>
                </View>
                
                {/* Subject breakdown */}
                {selectedPeriod.subjects && selectedPeriod.subjects.length > 0 && (
                  <View style={styles.subjectsContainer}>
                    <Text variant="titleSmall" style={styles.subjectsTitle}>Subject Breakdown</Text>
                    {selectedPeriod.subjects.map((subject, index) => (
                      <View key={index} style={styles.subjectItem}>
                        <View style={styles.subjectHeader}>
                          <Text variant="bodyMedium" style={styles.subjectName}>
                            {subject.name}
                          </Text>
                          <Text variant="bodySmall" style={styles.subjectHours}>
                            {subject.hours}h
                          </Text>
                        </View>
                        <Text variant="bodySmall" style={styles.subjectTasks}>
                          {subject.tasksCompleted} tasks completed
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
  selectorChip: {
    backgroundColor: colors.background,
    marginRight: 8,
  },
  selectedChip: {
    backgroundColor: colors.primary,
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
  trendContainer: {
    marginTop: 16,
  },
  trendCards: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 12,
  },
  trendCard: {
    flex: 1,
    backgroundColor: colors.background,
  },
  trendContent: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  trendValue: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  trendLabel: {
    color: colors.placeholder,
    textAlign: 'center',
    fontSize: 10,
  },
  trendInsight: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.paleBlue,
  },
  trendInsightText: {
    color: colors.text,
    textAlign: 'center',
    fontSize: 12,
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
  periodStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 12,
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
  },
  statValue: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    color: colors.placeholder,
    textAlign: 'center',
  },
  subjectsContainer: {
    marginTop: 16,
  },
  subjectsTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  subjectItem: {
    marginBottom: 8,
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
  },
  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  subjectName: {
    flex: 1,
    color: colors.text,
    fontWeight: '500',
  },
  subjectHours: {
    color: colors.secondary,
    fontWeight: 'bold',
  },
  subjectTasks: {
    color: colors.placeholder,
    fontSize: 11,
  },
  modalButton: {
    marginTop: 12,
  },
});

export default StudyTrendChart;