import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, ProgressBar } from 'react-native-paper';
import BaseChart from './BaseChart';
import { colors } from '../../utils/theme';

/**
 * Progress chart component for displaying goal tracking and completion rates
 * Uses progress bars with visual indicators
 */
const ProgressChart = ({ 
  data, 
  title, 
  showPercentage = true,
  style = {} 
}) => {
  // Handle empty or invalid data
  if (!data || data.length === 0) {
    return (
      <BaseChart title={title} style={style}>
        <Text variant="bodyMedium" style={{ color: colors.placeholder, textAlign: 'center' }}>
          No progress data available
        </Text>
      </BaseChart>
    );
  }

  const renderProgressItem = (item, index) => {
    const progress = Math.min(Math.max(item.progress || 0, 0), 1); // Ensure 0-1 range
    const percentage = Math.round(progress * 100);
    
    // Determine color based on progress
    let progressColor = colors.error; // Red for low progress
    if (progress >= 0.7) {
      progressColor = colors.success; // Green for high progress
    } else if (progress >= 0.4) {
      progressColor = colors.secondary; // Blue for medium progress
    }

    return (
      <View key={index} style={styles.progressItem}>
        <View style={styles.progressHeader}>
          <Text variant="bodyMedium" style={styles.progressLabel}>
            {item.label || `Goal ${index + 1}`}
          </Text>
          {showPercentage && (
            <Text variant="bodySmall" style={[styles.progressPercentage, { color: progressColor }]}>
              {percentage}%
            </Text>
          )}
        </View>
        <ProgressBar
          progress={progress}
          color={progressColor}
          style={styles.progressBar}
        />
        {item.subtitle && (
          <Text variant="bodySmall" style={styles.progressSubtitle}>
            {item.subtitle}
          </Text>
        )}
      </View>
    );
  };

  return (
    <BaseChart title={title} style={style} height="auto">
      <View style={styles.container}>
        {data.map((item, index) => renderProgressItem(item, index))}
      </View>
    </BaseChart>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: 8,
  },
  progressItem: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    flex: 1,
    color: colors.text,
    fontWeight: '500',
  },
  progressPercentage: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.disabled,
  },
  progressSubtitle: {
    marginTop: 4,
    color: colors.placeholder,
    fontSize: 11,
  },
});

export default ProgressChart;