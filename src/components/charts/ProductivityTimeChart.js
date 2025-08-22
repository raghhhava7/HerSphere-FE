import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Surface, Card, Modal, Portal, Button, Chip } from 'react-native-paper';
import { LineChart, BarChart } from 'react-native-chart-kit';
import BaseChart, { getChartConfig, getChartDimensions } from './BaseChart';
import { colors } from '../../utils/theme';

/**
 * Productivity Time Chart - shows productivity patterns throughout the day
 * Displays time-of-day productivity with task completion rates
 */
const ProductivityTimeChart = ({ 
  data, 
  title = "Time-of-Day Productivity",
  viewType = "line", // "line", "bar"
  metric = "tasks", // "tasks", "hours", "efficiency"
  style = {},
  onTimeSlotPress = null 
}) => {
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [currentView, setCurrentView] = useState(viewType);
  const [currentMetric, setCurrentMetric] = useState(metric);

  // Handle empty or invalid data
  if (!data || !data.hourlyData || data.hourlyData.length === 0) {
    return (
      <BaseChart title={title} style={style}>
        <Text variant="bodyMedium" style={{ color: colors.placeholder, textAlign: 'center' }}>
          No productivity data available
        </Text>
      </BaseChart>
    );
  }

  // Time labels (24-hour format converted to readable format)
  const timeLabels = data.hourlyData.map(item => {
    const hour = item.hour;
    if (hour === 0) return '12AM';
    if (hour < 12) return `${hour}AM`;
    if (hour === 12) return '12PM';
    return `${hour - 12}PM`;
  });

  // Get data based on selected metric
  const getMetricData = () => {
    switch (currentMetric) {
      case 'tasks':
        return data.hourlyData.map(item => item.tasksCompleted || 0);
      case 'hours':
        return data.hourlyData.map(item => item.studyHours || 0);
      case 'efficiency':
        return data.hourlyData.map(item => item.efficiency || 0);
      default:
        return data.hourlyData.map(item => item.tasksCompleted || 0);
    }
  };

  // Prepare chart data
  const chartData = {
    labels: timeLabels.filter((_, index) => index % 2 === 0), // Show every other label to avoid crowding
    datasets: [
      {
        data: getMetricData().filter((_, index) => index % 2 === 0),
        color: (opacity = 1) => `rgba(138, 158, 255, ${opacity})`,
        strokeWidth: 3,
      }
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
      fontSize: 9,
      fontFamily: 'Oswald-Regular',
    },
  };

  // Handle time slot press
  const handleTimeSlotPress = (data) => {
    const timeSlotIndex = data.index * 2; // Account for filtered labels
    const timeSlot = data.hourlyData[timeSlotIndex];
    setSelectedTimeSlot(timeSlot);
    setShowDetails(true);
    
    if (onTimeSlotPress) {
      onTimeSlotPress(timeSlot);
    }
  };

  // Render view toggle buttons
  const renderViewToggle = () => (
    <View style={styles.toggleContainer}>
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
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.metricToggle}
        contentContainerStyle={styles.metricContent}
      >
        {[
          { key: 'tasks', label: 'Tasks' },
          { key: 'hours', label: 'Hours' },
          { key: 'efficiency', label: 'Efficiency' }
        ].map((metricOption) => (
          <Chip
            key={metricOption.key}
            selected={currentMetric === metricOption.key}
            onPress={() => setCurrentMetric(metricOption.key)}
            style={[
              styles.metricChip,
              currentMetric === metricOption.key && styles.selectedChip
            ]}
            textStyle={[
              styles.chipText,
              currentMetric === metricOption.key && styles.selectedChipText
            ]}
            compact
          >
            {metricOption.label}
          </Chip>
        ))}
      </ScrollView>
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
      onDataPointClick={handleTimeSlotPress}
    />
  );

  // Render bar chart
  const renderBarChart = () => (
    <BarChart
      data={chartData}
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
      yAxisSuffix={currentMetric === 'hours' ? 'h' : currentMetric === 'efficiency' ? '%' : ''}
      onDataPointClick={handleTimeSlotPress}
    />
  );

  // Render productivity insights
  const renderProductivityInsights = () => {
    const peakHour = data.hourlyData.reduce((max, current) => 
      (current.tasksCompleted || 0) > (max.tasksCompleted || 0) ? current : max
    );
    
    const lowHour = data.hourlyData.reduce((min, current) => 
      (current.tasksCompleted || 0) < (min.tasksCompleted || 0) ? current : min
    );

    return (
      <View style={styles.insightsContainer}>
        <View style={styles.insightCards}>
          <Card style={styles.insightCard}>
            <Card.Content style={styles.insightContent}>
              <Text variant="bodySmall" style={styles.insightLabel}>Peak Hour</Text>
              <Text variant="titleMedium" style={[styles.insightValue, { color: colors.success }]}>
                {peakHour.hour < 12 ? `${peakHour.hour || 12}AM` : 
                 peakHour.hour === 12 ? '12PM' : `${peakHour.hour - 12}PM`}
              </Text>
              <Text variant="bodySmall" style={styles.insightSubtext}>
                {peakHour.tasksCompleted} tasks
              </Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.insightCard}>
            <Card.Content style={styles.insightContent}>
              <Text variant="bodySmall" style={styles.insightLabel}>Low Hour</Text>
              <Text variant="titleMedium" style={[styles.insightValue, { color: colors.error }]}>
                {lowHour.hour < 12 ? `${lowHour.hour || 12}AM` : 
                 lowHour.hour === 12 ? '12PM' : `${lowHour.hour - 12}PM`}
              </Text>
              <Text variant="bodySmall" style={styles.insightSubtext}>
                {lowHour.tasksCompleted} tasks
              </Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.insightCard}>
            <Card.Content style={styles.insightContent}>
              <Text variant="bodySmall" style={styles.insightLabel}>Avg/Hour</Text>
              <Text variant="titleMedium" style={[styles.insightValue, { color: colors.primary }]}>
                {(data.hourlyData.reduce((sum, item) => sum + (item.tasksCompleted || 0), 0) / 
                  data.hourlyData.length).toFixed(1)}
              </Text>
              <Text variant="bodySmall" style={styles.insightSubtext}>
                tasks/hour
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
        {renderViewToggle()}
        {currentView === 'line' ? renderLineChart() : renderBarChart()}
        {renderProductivityInsights()}
      </BaseChart>

      {/* Time Slot Details Modal */}
      <Portal>
        <Modal
          visible={showDetails}
          onDismiss={() => setShowDetails(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Surface style={styles.modalContent}>
            <Text variant="titleLarge" style={styles.modalTitle}>
              {selectedTimeSlot && (
                selectedTimeSlot.hour < 12 ? `${selectedTimeSlot.hour || 12}:00 AM` : 
                selectedTimeSlot.hour === 12 ? '12:00 PM' : `${selectedTimeSlot.hour - 12}:00 PM`
              )} Productivity
            </Text>
            
            {selectedTimeSlot && (
              <ScrollView style={styles.detailsContainer}>
                <View style={styles.statsGrid}>
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.primary }]}>
                      {selectedTimeSlot.tasksCompleted || 0}
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Tasks Completed</Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.secondary }]}>
                      {(selectedTimeSlot.studyHours || 0).toFixed(1)}h
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Study Hours</Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.accent }]}>
                      {selectedTimeSlot.efficiency || 0}%
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Efficiency</Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.success }]}>
                      {selectedTimeSlot.focusScore || 0}
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Focus Score</Text>
                  </View>
                </View>
                
                {/* Subject breakdown for this hour */}
                {selectedTimeSlot.subjects && selectedTimeSlot.subjects.length > 0 && (
                  <View style={styles.subjectsContainer}>
                    <Text variant="titleSmall" style={styles.subjectsTitle}>Subject Activity</Text>
                    {selectedTimeSlot.subjects.map((subject, index) => (
                      <View key={index} style={styles.subjectItem}>
                        <View style={styles.subjectHeader}>
                          <Text variant="bodyMedium" style={styles.subjectName}>
                            {subject.name}
                          </Text>
                          <Text variant="bodySmall" style={styles.subjectTime}>
                            {subject.minutes}min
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
  toggleContainer: {
    marginBottom: 16,
  },
  viewToggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 12,
    gap: 8,
  },
  toggleButton: {
    minWidth: 60,
  },
  activeToggle: {
    backgroundColor: colors.primary,
  },
  toggleLabel: {
    fontSize: 12,
  },
  metricToggle: {
    maxHeight: 40,
  },
  metricContent: {
    paddingHorizontal: 8,
    gap: 8,
  },
  metricChip: {
    backgroundColor: colors.background,
    marginRight: 8,
  },
  selectedChip: {
    backgroundColor: colors.secondary,
  },
  chipText: {
    color: colors.text,
    fontSize: 11,
  },
  selectedChipText: {
    color: colors.background,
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
  statsGrid: {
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
  subjectTime: {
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

export default ProductivityTimeChart;