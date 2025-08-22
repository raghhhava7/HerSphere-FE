import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface, Card, Modal, Portal, Button } from 'react-native-paper';
import { BarChart } from 'react-native-chart-kit';
import BaseChart, { getChartConfig, getChartDimensions } from './BaseChart';
import { colors } from '../../utils/theme';

/**
 * Subject Progress Chart - displays completion rates for each subject
 * Shows both overall completion and unit-level breakdown
 */
const SubjectProgressChart = ({ 
  data, 
  title = "Subject Completion Rates",
  showUnitDetails = true,
  style = {},
  onSubjectPress = null 
}) => {
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  // Handle empty or invalid data
  if (!data || data.length === 0) {
    return (
      <BaseChart title={title} style={style}>
        <Text variant="bodyMedium" style={{ color: colors.placeholder, textAlign: 'center' }}>
          No subject progress data available
        </Text>
      </BaseChart>
    );
  }

  // Prepare chart data
  const chartData = {
    labels: data.map(subject => subject.shortName || subject.name.substring(0, 8)),
    datasets: [{
      data: data.map(subject => subject.completionRate || 0),
      color: (opacity = 1) => `rgba(138, 158, 255, ${opacity})`,
    }]
  };

  const chartConfig = {
    ...getChartConfig(),
    color: (opacity = 1) => `rgba(138, 158, 255, ${opacity})`,
    barPercentage: 0.6,
    decimalPlaces: 0,
    propsForLabels: {
      fontSize: 10,
      fontFamily: 'Oswald-Regular',
    },
  };

  // Handle subject selection
  const handleSubjectPress = (chartData, index) => {
    const subject = data[index];
    setSelectedSubject(subject);
    setShowDetails(true);
    
    if (onSubjectPress) {
      onSubjectPress(subject, index);
    }
  };

  // Render unit progress for selected subject
  const renderUnitProgress = (units) => {
    if (!units || units.length === 0) return null;

    return (
      <View style={styles.unitsContainer}>
        <Text variant="titleSmall" style={styles.unitsTitle}>Unit Progress</Text>
        {units.map((unit, index) => (
          <View key={index} style={styles.unitItem}>
            <View style={styles.unitHeader}>
              <Text variant="bodyMedium" style={styles.unitName}>
                {unit.name}
              </Text>
              <Text variant="bodySmall" style={[
                styles.unitCompletion,
                { color: unit.completionRate >= 80 ? colors.success : 
                         unit.completionRate >= 50 ? colors.secondary : colors.error }
              ]}>
                {unit.completionRate}%
              </Text>
            </View>
            <View style={styles.unitProgress}>
              <View 
                style={[
                  styles.unitProgressBar,
                  { 
                    width: `${unit.completionRate}%`,
                    backgroundColor: unit.completionRate >= 80 ? colors.success : 
                                   unit.completionRate >= 50 ? colors.secondary : colors.error
                  }
                ]}
              />
            </View>
            <Text variant="bodySmall" style={styles.unitTasks}>
              {unit.completedTasks}/{unit.totalTasks} tasks completed
            </Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <>
      <BaseChart title={title} style={style}>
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
          yAxisSuffix="%"
          yAxisInterval={1}
          onDataPointClick={({ index }) => handleSubjectPress(chartData, index)}
        />
        
        {/* Subject Cards for Quick Overview */}
        <View style={styles.subjectCards}>
          {data.slice(0, 3).map((subject, index) => (
            <TouchableOpacity
              key={index}
              style={styles.subjectCard}
              onPress={() => handleSubjectPress(chartData, index)}
            >
              <Card style={styles.card}>
                <Card.Content style={styles.cardContent}>
                  <Text variant="bodySmall" style={styles.cardTitle} numberOfLines={1}>
                    {subject.name}
                  </Text>
                  <Text variant="headlineSmall" style={[
                    styles.cardValue,
                    { color: subject.completionRate >= 80 ? colors.success : 
                             subject.completionRate >= 50 ? colors.secondary : colors.error }
                  ]}>
                    {subject.completionRate}%
                  </Text>
                  <Text variant="bodySmall" style={styles.cardSubtitle}>
                    {subject.completedTasks}/{subject.totalTasks} tasks
                  </Text>
                </Card.Content>
              </Card>
            </TouchableOpacity>
          ))}
        </View>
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
              <View style={styles.detailsContainer}>
                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[
                      styles.statValue,
                      { color: selectedSubject.completionRate >= 80 ? colors.success : 
                               selectedSubject.completionRate >= 50 ? colors.secondary : colors.error }
                    ]}>
                      {selectedSubject.completionRate}%
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Completion</Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.primary }]}>
                      {selectedSubject.studyHours || 0}h
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Study Hours</Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.accent }]}>
                      {selectedSubject.completedTasks}/{selectedSubject.totalTasks}
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Tasks</Text>
                  </View>
                </View>
                
                {showUnitDetails && selectedSubject.units && renderUnitProgress(selectedSubject.units)}
              </View>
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
  subjectCards: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 8,
  },
  subjectCard: {
    flex: 1,
  },
  card: {
    backgroundColor: colors.background,
  },
  cardContent: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  cardTitle: {
    color: colors.placeholder,
    textAlign: 'center',
    marginBottom: 4,
  },
  cardValue: {
    fontWeight: 'bold',
    marginBottom: 2,
  },
  cardSubtitle: {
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
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    color: colors.placeholder,
  },
  unitsContainer: {
    marginTop: 16,
  },
  unitsTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  unitItem: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
  },
  unitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  unitName: {
    flex: 1,
    color: colors.text,
    fontWeight: '500',
  },
  unitCompletion: {
    fontWeight: 'bold',
  },
  unitProgress: {
    height: 6,
    backgroundColor: colors.disabled,
    borderRadius: 3,
    marginBottom: 4,
  },
  unitProgressBar: {
    height: '100%',
    borderRadius: 3,
  },
  unitTasks: {
    color: colors.placeholder,
    fontSize: 11,
  },
  modalButton: {
    marginTop: 12,
  },
});

export default SubjectProgressChart;