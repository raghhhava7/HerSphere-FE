import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, SegmentedButtons, Surface } from 'react-native-paper';
import { colors, commonStyles } from '../../utils/theme';

const DATE_RANGES = [
  { value: '7d', label: '7D' },
  { value: '30d', label: '30D' },
  { value: '90d', label: '3M' },
  { value: '1y', label: '1Y' },
];

const DateRangeSelector = ({ selectedRange, onRangeChange }) => {
  const getDateRangeDescription = (range) => {
    switch (range) {
      case '7d':
        return 'Last 7 days';
      case '30d':
        return 'Last 30 days';
      case '90d':
        return 'Last 3 months';
      case '1y':
        return 'Last year';
      default:
        return 'Last 30 days';
    }
  };

  return (
    <Surface style={styles.container}>
      <View style={styles.header}>
        <Text variant="titleMedium" style={styles.title}>
          Time Range
        </Text>
        <Text variant="bodySmall" style={styles.description}>
          {getDateRangeDescription(selectedRange)}
        </Text>
      </View>
      
      <SegmentedButtons
        value={selectedRange}
        onValueChange={onRangeChange}
        buttons={DATE_RANGES.map(range => ({
          value: range.value,
          label: range.label,
          style: {
            backgroundColor: selectedRange === range.value ? colors.primary : colors.background,
            minWidth: 60,
          },
          labelStyle: {
            color: selectedRange === range.value ? colors.background : colors.text,
            fontSize: 12,
            fontWeight: selectedRange === range.value ? 'bold' : 'normal',
          },
        }))}
        style={styles.segmentedButtons}
      />
    </Surface>
  );
};

const styles = StyleSheet.create({
  container: {
    margin: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  header: {
    marginBottom: 12,
    alignItems: 'center',
  },
  title: {
    color: colors.text,
    fontWeight: '500',
    marginBottom: 4,
  },
  description: {
    color: colors.placeholder,
    textAlign: 'center',
  },
  segmentedButtons: {
    backgroundColor: colors.background,
  },
});

export default DateRangeSelector;