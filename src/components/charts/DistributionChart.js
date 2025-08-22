import React, { useState } from 'react';
import { PieChart } from 'react-native-chart-kit';
import { Text, Modal, Portal, Surface, Button } from 'react-native-paper';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import BaseChart, { getChartConfig, getChartDimensions } from './BaseChart';
import { colors } from '../../utils/theme';

/**
 * Pie chart component for displaying distributions
 * Used for time allocation, completion rates, category breakdowns
 */
const DistributionChart = ({ 
  data, 
  title, 
  labels = [], 
  showLegend = true,
  style = {},
  onSegmentPress = null 
}) => {
  const [selectedSegment, setSelectedSegment] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  // Handle empty or invalid data
  if (!data || data.length === 0) {
    return (
      <BaseChart title={title} style={style}>
        <Text variant="bodyMedium" style={{ color: colors.placeholder, textAlign: 'center' }}>
          No distribution data available
        </Text>
      </BaseChart>
    );
  }

  // Define a color palette for pie chart segments
  const pieColors = [
    colors.primary,      // #FF6B8A
    colors.secondary,    // #8A9EFF
    colors.lightPink,    // #FFCAD4
    colors.paleBlue,     // #D8E2FF
    colors.softPurple,   // #E2D1F9
    colors.softGreen,    // #D0F0C0
    colors.accent,       // #FFB6C1
    colors.cream,        // #FFF8E1
  ];

  // Ensure data has proper structure with colors
  const chartData = data.map((item, index) => ({
    name: item.name || labels[index] || `Item ${index + 1}`,
    value: item.value || 0,
    color: item.color || pieColors[index % pieColors.length],
    legendFontColor: colors.text,
    legendFontSize: 12,
    legendFontFamily: 'Oswald-Regular',
  }));

  const chartConfig = {
    ...getChartConfig(),
    color: (opacity = 1) => `rgba(255, 107, 138, ${opacity})`,
  };

  // Handle segment press
  const handleSegmentPress = (segment, index) => {
    setSelectedSegment({
      ...segment,
      index: index,
      percentage: ((segment.value / chartData.reduce((sum, item) => sum + item.value, 0)) * 100).toFixed(1)
    });
    setShowDetails(true);
    
    // Call external handler if provided
    if (onSegmentPress) {
      onSegmentPress(segment, index);
    }
  };

  // Create interactive legend
  const renderInteractiveLegend = () => {
    if (!showLegend) return null;
    
    return (
      <View style={styles.legendContainer}>
        {chartData.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.legendItem}
            onPress={() => handleSegmentPress(item, index)}
          >
            <View style={[styles.legendColor, { backgroundColor: item.color }]} />
            <Text variant="bodySmall" style={styles.legendText}>
              {item.name} ({item.value})
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <>
      <BaseChart title={title} style={style}>
        <PieChart
          data={chartData}
          width={getChartDimensions().width - 32} // Account for BaseChart padding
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
          hasLegend={false} // We'll use our custom interactive legend
          avoidFalseZero={true}
        />
        
        {/* Custom Interactive Legend */}
        {renderInteractiveLegend()}
      </BaseChart>

      {/* Segment Details Modal */}
      <Portal>
        <Modal
          visible={showDetails}
          onDismiss={() => setShowDetails(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Surface style={styles.modalContent}>
            <Text variant="titleLarge" style={styles.modalTitle}>
              Segment Details
            </Text>
            
            {selectedSegment && (
              <View style={styles.detailsContainer}>
                <View style={styles.segmentHeader}>
                  <View style={[styles.segmentColor, { backgroundColor: selectedSegment.color }]} />
                  <Text variant="titleMedium" style={styles.segmentName}>
                    {selectedSegment.name}
                  </Text>
                </View>
                
                <Text variant="headlineMedium" style={styles.detailValue}>
                  {selectedSegment.value}
                </Text>
                
                <Text variant="bodyLarge" style={styles.detailPercentage}>
                  {selectedSegment.percentage}% of total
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
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 12,
    paddingHorizontal: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
    marginVertical: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: colors.background,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  legendText: {
    color: colors.text,
    fontSize: 11,
  },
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
  segmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  segmentColor: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 12,
  },
  segmentName: {
    color: colors.text,
    fontWeight: '500',
  },
  detailValue: {
    color: colors.primary,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  detailPercentage: {
    color: colors.placeholder,
    textAlign: 'center',
  },
  modalButton: {
    marginTop: 12,
  },
});

export default DistributionChart;