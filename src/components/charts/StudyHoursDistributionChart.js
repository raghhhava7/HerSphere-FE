import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Surface, Card, Modal, Portal, Button } from 'react-native-paper';
import { PieChart, BarChart } from 'react-native-chart-kit';
import BaseChart, { getChartConfig, getChartDimensions } from './BaseChart';
import { colors } from '../../utils/theme';

/**
 * Study Hours Distribution Chart - shows time allocation across subjects
 * Supports both pie chart and bar chart views
 */
const StudyHoursDistributionChart = ({ 
  data, 
  title = "Study Hours Distribution",
  viewType = "pie", // "pie" or "bar"
  timeRange = "week",
  style = {},
  onSubjectPress = null 
}) => {
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [currentView, setCurrentView] = useState(viewType);

  // Handle empty or invalid data
  if (!data || data.length === 0) {
    return (
      <BaseChart title={title} style={style}>
        <Text variant="bodyMedium" style={{ color: colors.placeholder, textAlign: 'center' }}>
          No study hours data available
        </Text>
      </BaseChart>
    );
  }

  // Calculate total hours and percentages
  const totalHours = data.reduce((sum, subject) => sum + (subject.hours || 0), 0);
  const dataWithPercentages = data.map(subject => ({
    ...subject,
    percentage: totalHours > 0 ? ((subject.hours / totalHours) * 100).toFixed(1) : 0
  }));

  // Color palette for subjects
  const subjectColors = [
    colors.primary,      // #FF6B8A
    colors.secondary,    // #8A9EFF
    colors.lightPink,    // #FFCAD4
    colors.paleBlue,     // #D8E2FF
    colors.softPurple,   // #E2D1F9
    colors.softGreen,    // #D0F0C0
    colors.accent,       // #FFB6C1
    colors.cream,        // #FFF8E1
  ];

  // Prepare pie chart data
  const pieChartData = dataWithPercentages.map((subject, index) => ({
    name: subject.shortName || subject.name.substring(0, 8),
    value: subject.hours,
    color: subject.color || subjectColors[index % subjectColors.length],
    legendFontColor: colors.text,
    legendFontSize: 11,
    legendFontFamily: 'Oswald-Regular',
  }));

  // Prepare bar chart data
  const barChartData = {
    labels: dataWithPercentages.map(subject => subject.shortName || subject.name.substring(0, 6)),
    datasets: [{
      data: dataWithPercentages.map(subject => subject.hours),
      color: (opacity = 1) => `rgba(138, 158, 255, ${opacity})`,
    }]
  };

  const chartConfig = {
    ...getChartConfig(),
    color: (opacity = 1) => `rgba(138, 158, 255, ${opacity})`,
    barPercentage: 0.6,
    decimalPlaces: 1,
    propsForLabels: {
      fontSize: 10,
      fontFamily: 'Oswald-Regular',
    },
  };

  // Handle subject selection
  const handleSubjectPress = (subject, index) => {
    setSelectedSubject(dataWithPercentages[index]);
    setShowDetails(true);
    
    if (onSubjectPress) {
      onSubjectPress(subject, index);
    }
  };

  // Render view toggle buttons
  const renderViewToggle = () => (
    <View style={styles.viewToggle}>
      <Button
        mode={currentView === 'pie' ? 'contained' : 'outlined'}
        onPress={() => setCurrentView('pie')}
        style={[styles.toggleButton, currentView === 'pie' && styles.activeToggle]}
        labelStyle={styles.toggleLabel}
        compact
      >
        Pie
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

  // Render pie chart view
  const renderPieChart = () => (
    <View style={styles.chartContainer}>
      <PieChart
        data={pieChartData}
        width={getChartDimensions().width - 32}
        height={getChartDimensions().height}
        chartConfig={chartConfig}
        accessor="value"
        backgroundColor="transparent"
        paddingLeft="15"
        center={[10, 0]}
        style={{
          marginVertical: 8,
          borderRadius: 16,
        }}
        hasLegend={false}
        avoidFalseZero={true}
      />
      
      {/* Custom Legend with Hours */}
      <View style={styles.legendContainer}>
        {pieChartData.map((item, index) => (
          <View key={index} style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: item.color }]} />
            <Text variant="bodySmall" style={styles.legendText}>
              {item.name}: {item.value}h ({dataWithPercentages[index].percentage}%)
            </Text>
          </View>
        ))}
      </View>
    </View>
  );

  // Render bar chart view
  const renderBarChart = () => (
    <BarChart
      data={barChartData}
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
      yAxisSuffix="h"
      yAxisInterval={1}
      onDataPointClick={({ index }) => handleSubjectPress(pieChartData[index], index)}
    />
  );

  // Render summary cards
  const renderSummaryCards = () => (
    <View style={styles.summaryContainer}>
      <Card style={styles.summaryCard}>
        <Card.Content style={styles.summaryContent}>
          <Text variant="headlineSmall" style={[styles.summaryValue, { color: colors.primary }]}>
            {totalHours.toFixed(1)}h
          </Text>
          <Text variant="bodySmall" style={styles.summaryLabel}>
            Total This {timeRange}
          </Text>
        </Card.Content>
      </Card>
      
      <Card style={styles.summaryCard}>
        <Card.Content style={styles.summaryContent}>
          <Text variant="headlineSmall" style={[styles.summaryValue, { color: colors.secondary }]}>
            {(totalHours / (timeRange === 'week' ? 7 : 30)).toFixed(1)}h
          </Text>
          <Text variant="bodySmall" style={styles.summaryLabel}>
            Daily Average
          </Text>
        </Card.Content>
      </Card>
      
      <Card style={styles.summaryCard}>
        <Card.Content style={styles.summaryContent}>
          <Text variant="headlineSmall" style={[styles.summaryValue, { color: colors.accent }]}>
            {data.length}
          </Text>
          <Text variant="bodySmall" style={styles.summaryLabel}>
            Active Subjects
          </Text>
        </Card.Content>
      </Card>
    </View>
  );

  return (
    <>
      <BaseChart title={title} style={style}>
        {renderViewToggle()}
        {currentView === 'pie' ? renderPieChart() : renderBarChart()}
        {renderSummaryCards()}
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
                <View style={styles.statsGrid}>
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.primary }]}>
                      {selectedSubject.hours}h
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Study Hours</Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.secondary }]}>
                      {selectedSubject.percentage}%
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Of Total Time</Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.accent }]}>
                      {(selectedSubject.hours / (timeRange === 'week' ? 7 : 30)).toFixed(1)}h
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Daily Average</Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.success }]}>
                      {selectedSubject.sessions || 0}
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Study Sessions</Text>
                  </View>
                </View>
                
                {/* Recent Study Sessions */}
                {selectedSubject.recentSessions && (
                  <View style={styles.sessionsContainer}>
                    <Text variant="titleSmall" style={styles.sessionsTitle}>Recent Sessions</Text>
                    {selectedSubject.recentSessions.slice(0, 5).map((session, index) => (
                      <View key={index} style={styles.sessionItem}>
                        <Text variant="bodyMedium" style={styles.sessionDate}>
                          {session.date}
                        </Text>
                        <Text variant="bodySmall" style={styles.sessionDuration}>
                          {session.duration}h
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
    backgroundColor: colors.primary,
  },
  toggleLabel: {
    fontSize: 12,
  },
  chartContainer: {
    alignItems: 'center',
  },
  legendContainer: {
    marginTop: 16,
    paddingHorizontal: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    color: colors.text,
    fontSize: 11,
    flex: 1,
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 8,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.background,
  },
  summaryContent: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  summaryValue: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  summaryLabel: {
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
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
  sessionsContainer: {
    marginTop: 16,
  },
  sessionsTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  sessionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: colors.background,
    borderRadius: 6,
    marginBottom: 4,
  },
  sessionDate: {
    color: colors.text,
  },
  sessionDuration: {
    color: colors.placeholder,
  },
  modalButton: {
    marginTop: 12,
  },
});

export default StudyHoursDistributionChart;