import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Surface, Card, Modal, Portal, Button, Chip } from 'react-native-paper';
import { LineChart } from 'react-native-chart-kit';
import BaseChart, { getChartConfig, getChartDimensions } from './BaseChart';
import { colors } from '../../utils/theme';

/**
 * Task Completion Timeline Chart - shows task completion over time
 * Displays daily/weekly completion trends with subject breakdown
 */
const TaskCompletionTimelineChart = ({ 
  data, 
  title = "Task Completion Timeline",
  timeRange = "week", // "week", "month", "quarter"
  showSubjectBreakdown = true,
  style = {},
  onDataPointPress = null 
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('all');

  // Handle empty or invalid data
  if (!data || !data.timeline || data.timeline.length === 0) {
    return (
      <BaseChart title={title} style={style}>
        <Text variant="bodyMedium" style={{ color: colors.placeholder, textAlign: 'center' }}>
          No task completion data available
        </Text>
      </BaseChart>
    );
  }

  // Get unique subjects for filtering
  const subjects = ['all', ...new Set(data.timeline.flatMap(period => 
    period.subjects ? period.subjects.map(s => s.name) : []
  ))];

  // Filter data based on selected subject
  const filteredData = selectedSubject === 'all' 
    ? data.timeline 
    : data.timeline.map(period => ({
        ...period,
        completedTasks: period.subjects 
          ? period.subjects.find(s => s.name === selectedSubject)?.completedTasks || 0
          : 0
      }));

  // Prepare chart data
  const chartData = {
    labels: filteredData.map(period => {
      const date = new Date(period.date);
      return timeRange === 'week' 
        ? date.toLocaleDateString('en-US', { weekday: 'short' })
        : timeRange === 'month'
        ? date.getDate().toString()
        : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }),
    datasets: [
      {
        data: filteredData.map(period => period.completedTasks || 0),
        color: (opacity = 1) => `rgba(138, 158, 255, ${opacity})`,
        strokeWidth: 3,
      },
      // Add trend line if data is sufficient
      ...(filteredData.length > 3 ? [{
        data: calculateTrendLine(filteredData.map(p => p.completedTasks || 0)),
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
      r: "6",
      strokeWidth: "2",
      stroke: colors.secondary,
      fill: colors.background,
    },
    propsForLabels: {
      fontSize: 10,
      fontFamily: 'Oswald-Regular',
    },
  };

  // Calculate simple trend line using linear regression
  function calculateTrendLine(values) {
    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((sum, val) => sum + val, 0);
    const sumXY = values.reduce((sum, val, index) => sum + (index * val), 0);
    const sumXX = (n * (n - 1) * (2 * n - 1)) / 6;
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    return values.map((_, index) => slope * index + intercept);
  }

  // Handle data point press
  const handleDataPointPress = (data) => {
    const periodIndex = data.index;
    const period = filteredData[periodIndex];
    setSelectedPeriod(period);
    setShowDetails(true);
    
    if (onDataPointPress) {
      onDataPointPress(data);
    }
  };

  // Render subject filter chips
  const renderSubjectFilters = () => (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      style={styles.filtersContainer}
      contentContainerStyle={styles.filtersContent}
    >
      {subjects.map((subject, index) => (
        <Chip
          key={index}
          selected={selectedSubject === subject}
          onPress={() => setSelectedSubject(subject)}
          style={[
            styles.filterChip,
            selectedSubject === subject && styles.selectedChip
          ]}
          textStyle={[
            styles.chipText,
            selectedSubject === subject && styles.selectedChipText
          ]}
          compact
        >
          {subject === 'all' ? 'All Subjects' : subject}
        </Chip>
      ))}
    </ScrollView>
  );

  // Render completion stats
  const renderCompletionStats = () => {
    const totalCompleted = filteredData.reduce((sum, period) => sum + (period.completedTasks || 0), 0);
    const averagePerPeriod = totalCompleted / filteredData.length;
    const bestDay = filteredData.reduce((max, period) => 
      (period.completedTasks || 0) > (max.completedTasks || 0) ? period : max, filteredData[0]);

    return (
      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.primary }]}>
              {totalCompleted}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Total Completed
            </Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.secondary }]}>
              {averagePerPeriod.toFixed(1)}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Daily Average
            </Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text variant="headlineSmall" style={[styles.statValue, { color: colors.success }]}>
              {bestDay.completedTasks || 0}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Best Day
            </Text>
          </Card.Content>
        </Card>
      </View>
    );
  };

  return (
    <>
      <BaseChart title={title} style={style}>
        {showSubjectBreakdown && renderSubjectFilters()}
        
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
          onDataPointClick={handleDataPointPress}
        />
        
        {renderCompletionStats()}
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
                      {selectedPeriod.completedTasks || 0}
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Tasks Completed</Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.secondary }]}>
                      {selectedPeriod.studyHours || 0}h
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Study Hours</Text>
                  </View>
                </View>
                
                {/* Subject Breakdown */}
                {selectedPeriod.subjects && selectedPeriod.subjects.length > 0 && (
                  <View style={styles.subjectsContainer}>
                    <Text variant="titleSmall" style={styles.subjectsTitle}>Subject Breakdown</Text>
                    {selectedPeriod.subjects.map((subject, index) => (
                      <View key={index} style={styles.subjectItem}>
                        <View style={styles.subjectHeader}>
                          <Text variant="bodyMedium" style={styles.subjectName}>
                            {subject.name}
                          </Text>
                          <Text variant="bodySmall" style={styles.subjectTasks}>
                            {subject.completedTasks} tasks
                          </Text>
                        </View>
                        
                        {subject.tasks && subject.tasks.length > 0 && (
                          <View style={styles.tasksList}>
                            {subject.tasks.slice(0, 3).map((task, taskIndex) => (
                              <Text key={taskIndex} variant="bodySmall" style={styles.taskItem}>
                                • {task.title}
                              </Text>
                            ))}
                            {subject.tasks.length > 3 && (
                              <Text variant="bodySmall" style={styles.moreTasks}>
                                +{subject.tasks.length - 3} more tasks
                              </Text>
                            )}
                          </View>
                        )}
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
  filtersContainer: {
    marginBottom: 16,
  },
  filtersContent: {
    paddingHorizontal: 8,
    gap: 8,
  },
  filterChip: {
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
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.background,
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
  periodStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
    minWidth: 100,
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
    marginBottom: 12,
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
  },
  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  subjectName: {
    flex: 1,
    color: colors.text,
    fontWeight: '500',
  },
  subjectTasks: {
    color: colors.secondary,
    fontWeight: 'bold',
  },
  tasksList: {
    marginTop: 8,
  },
  taskItem: {
    color: colors.placeholder,
    marginBottom: 2,
    paddingLeft: 8,
  },
  moreTasks: {
    color: colors.placeholder,
    fontStyle: 'italic',
    paddingLeft: 8,
    marginTop: 4,
  },
  modalButton: {
    marginTop: 12,
  },
});

export default TaskCompletionTimelineChart;