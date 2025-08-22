import React, { useState } from 'react';
import { BarChart } from 'react-native-chart-kit';
import { Text, Modal, Portal, Surface, Button } from 'react-native-paper';
import { View, StyleSheet } from 'react-native';
import BaseChart, { getChartConfig, getChartDimensions } from './BaseChart';
import { colors } from '../../utils/theme';

/**
 * Bar chart component for displaying comparisons
 * Used for subject progress, daily activities, period comparisons
 */
const ComparisonChart = ({ 
  data, 
  title, 
  categories = [], 
  showValues = true,
  style = {},
  onDataPointPress = null 
}) => {
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  // Handle empty or invalid data
  if (!data || !data.datasets || data.datasets.length === 0) {
    return (
      <BaseChart title={title} style={style}>
        <Text variant="bodyMedium" style={{ color: colors.placeholder, textAlign: 'center' }}>
          No comparison data available
        </Text>
      </BaseChart>
    );
  }

  // Ensure data has proper structure
  const chartData = {
    labels: data.labels || [],
    datasets: data.datasets.map(dataset => ({
      data: dataset.data || [],
      color: (opacity = 1) => dataset.color || `rgba(138, 158, 255, ${opacity})`, // Secondary color
    })),
  };

  const chartConfig = {
    ...getChartConfig(),
    // Custom configuration for bar charts
    color: (opacity = 1) => `rgba(138, 158, 255, ${opacity})`, // Use secondary color for bars
    barPercentage: 0.7,
    decimalPlaces: 1,
    propsForLabels: {
      fontSize: 11,
      fontFamily: 'Oswald-Regular',
    },
  };

  // Handle data point press
  const handleDataPointClick = (data) => {
    const pointIndex = data.index;
    const pointValue = data.value;
    const pointLabel = chartData.labels[pointIndex];
    
    setSelectedPoint({
      index: pointIndex,
      value: pointValue,
      label: pointLabel,
      category: categories[pointIndex] || pointLabel,
    });
    setShowDetails(true);
    
    // Call external handler if provided
    if (onDataPointPress) {
      onDataPointPress(data);
    }
  };

  return (
    <>
      <BaseChart title={title} style={style}>
        <BarChart
          data={chartData}
          width={getChartDimensions().width - 32} // Account for BaseChart padding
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
          showValuesOnTopOfBars={showValues}
          yAxisSuffix=""
          yAxisInterval={1}
          onDataPointClick={handleDataPointClick}
        />
      </BaseChart>

      {/* Data Point Details Modal */}
      <Portal>
        <Modal
          visible={showDetails}
          onDismiss={() => setShowDetails(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Surface style={styles.modalContent}>
            <Text variant="titleLarge" style={styles.modalTitle}>
              Category Details
            </Text>
            
            {selectedPoint && (
              <View style={styles.detailsContainer}>
                <Text variant="bodyLarge" style={styles.detailLabel}>
                  Category: {selectedPoint.label}
                </Text>
                <Text variant="headlineMedium" style={styles.detailValue}>
                  {selectedPoint.value}%
                </Text>
                
                <Text variant="bodyMedium" style={styles.detailContext}>
                  {selectedPoint.category} performance metric
                </Text>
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
  modalContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '90%',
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
    alignItems: 'center',
    marginBottom: 20,
  },
  detailLabel: {
    color: colors.placeholder,
    marginBottom: 8,
  },
  detailValue: {
    color: colors.secondary,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  detailContext: {
    color: colors.text,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  modalButton: {
    marginTop: 12,
  },
});

export default ComparisonChart;