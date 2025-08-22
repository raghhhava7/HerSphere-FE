import React, { useState } from 'react';
import { LineChart } from 'react-native-chart-kit';
import { Text, Modal, Portal, Surface, Button } from 'react-native-paper';
import { View, StyleSheet } from 'react-native';
import BaseChart, { getChartConfig, getChartDimensions } from './BaseChart';
import { colors } from '../../utils/theme';

/**
 * Line chart component for displaying trends over time
 * Used for metrics like water intake, study hours, exercise data
 */
const TrendChart = ({ 
  data, 
  title, 
  metric = '', 
  timeRange = '7d',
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
          No data available for the selected time range
        </Text>
      </BaseChart>
    );
  }

  // Ensure data has proper structure
  const chartData = {
    labels: data.labels || [],
    datasets: data.datasets.map(dataset => ({
      data: dataset.data || [],
      color: (opacity = 1) => dataset.color || `rgba(255, 107, 138, ${opacity})`,
      strokeWidth: dataset.strokeWidth || 2,
    })),
  };

  const chartConfig = {
    ...getChartConfig(),
    // Custom configuration for trend charts
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: colors.primary,
      fill: colors.background,
    },
    // Show decimal places for certain metrics
    decimalPlaces: metric === 'water' || metric === 'hours' ? 1 : 0,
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
      metric: metric,
    });
    setShowDetails(true);
    
    // Call external handler if provided
    if (onDataPointPress) {
      onDataPointPress(data);
    }
  };

  const getMetricUnit = (metric) => {
    switch (metric) {
      case 'water':
        return 'L';
      case 'hours':
        return 'hours';
      case 'steps':
        return 'steps';
      case 'minutes':
        return 'min';
      default:
        return '';
    }
  };

  return (
    <>
      <BaseChart title={title} style={style}>
        <LineChart
          data={chartData}
          width={getChartDimensions().width - 32} // Account for BaseChart padding
          height={getChartDimensions().height}
          chartConfig={chartConfig}
          bezier // Smooth curves
          style={{
            marginVertical: 8,
            borderRadius: 16,
          }}
          withInnerLines={true}
          withOuterLines={false}
          withVerticalLines={true}
          withHorizontalLines={true}
          withDots={true}
          withShadow={false}
          fromZero={true}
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
              Data Point Details
            </Text>
            
            {selectedPoint && (
              <View style={styles.detailsContainer}>
                <Text variant="bodyLarge" style={styles.detailLabel}>
                  Date: {selectedPoint.label}
                </Text>
                <Text variant="headlineMedium" style={styles.detailValue}>
                  {selectedPoint.value} {getMetricUnit(selectedPoint.metric)}
                </Text>
                
                {/* Additional context based on metric */}
                {selectedPoint.metric === 'water' && (
                  <Text variant="bodyMedium" style={styles.detailContext}>
                    Daily water intake goal: 2.0L
                  </Text>
                )}
                
                {selectedPoint.metric === 'hours' && (
                  <Text variant="bodyMedium" style={styles.detailContext}>
                    Daily study goal: 5.0 hours
                  </Text>
                )}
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
    color: colors.primary,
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

export default TrendChart;