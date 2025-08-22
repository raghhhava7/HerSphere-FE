import React from 'react';
import { View, Dimensions, StyleSheet } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { colors, commonStyles } from '../../utils/theme';

const screenWidth = Dimensions.get('window').width;

/**
 * Base chart component with common styling and theme integration
 * Provides consistent styling across all chart types
 */
const BaseChart = ({ 
  title, 
  children, 
  height = 220, 
  style = {},
  showTitle = true 
}) => {
  return (
    <Surface style={[styles.container, commonStyles.shadow, style]}>
      {showTitle && title && (
        <Text variant="titleMedium" style={styles.title}>
          {title}
        </Text>
      )}
      <View style={[styles.chartContainer, { height }]}>
        {children}
      </View>
    </Surface>
  );
};

/**
 * Common chart configuration that matches app theme
 */
export const getChartConfig = () => ({
  backgroundColor: colors.background,
  backgroundGradientFrom: colors.background,
  backgroundGradientTo: colors.background,
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(255, 107, 138, ${opacity})`, // Primary color
  labelColor: (opacity = 1) => `rgba(51, 51, 51, ${opacity})`, // Text color
  style: {
    borderRadius: 16,
  },
  propsForDots: {
    r: '4',
    strokeWidth: '2',
    stroke: colors.primary,
    fill: colors.primary,
  },
  propsForBackgroundLines: {
    strokeDasharray: '', // solid lines
    stroke: colors.disabled,
    strokeWidth: 1,
    strokeOpacity: 0.3,
  },
  propsForLabels: {
    fontSize: 12,
    fontFamily: 'Oswald-Regular',
  },
  fillShadowGradient: colors.primary,
  fillShadowGradientOpacity: 0.3,
});

/**
 * Chart dimensions configuration
 */
export const getChartDimensions = (customWidth = null) => ({
  width: customWidth || screenWidth - 32, // Account for padding
  height: 220,
});

/**
 * Common chart styles
 */
const styles = StyleSheet.create({
  container: {
    margin: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.background,
  },
  title: {
    marginBottom: 12,
    color: colors.text,
    textAlign: 'center',
    fontWeight: '500',
  },
  chartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default BaseChart;