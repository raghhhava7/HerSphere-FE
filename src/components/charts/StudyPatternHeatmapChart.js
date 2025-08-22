import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Surface, Card, Modal, Portal, Button, Chip } from 'react-native-paper';
import BaseChart from './BaseChart';
import { colors } from '../../utils/theme';

/**
 * Study Pattern Heatmap Chart - shows study intensity across days and hours
 * Displays daily study patterns with time-of-day breakdown
 */
const StudyPatternHeatmapChart = ({ 
  data, 
  title = "Daily Study Pattern Heatmap",
  viewType = "week", // "week", "month"
  style = {},
  onCellPress = null 
}) => {
  const [selectedCell, setSelectedCell] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [currentView, setCurrentView] = useState(viewType);

  // Handle empty or invalid data
  if (!data || !data.heatmapData || data.heatmapData.length === 0) {
    return (
      <BaseChart title={title} style={style}>
        <Text variant="bodyMedium" style={{ color: colors.placeholder, textAlign: 'center' }}>
          No study pattern data available
        </Text>
      </BaseChart>
    );
  }

  // Time slots (hours of the day)
  const timeSlots = Array.from({ length: 24 }, (_, i) => {
    const hour = i;
    return hour < 12 ? `${hour || 12}${hour < 12 ? 'AM' : 'PM'}` : `${hour - 12 || 12}PM`;
  });

  // Days of the week
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // Get intensity color based on study hours
  const getIntensityColor = (hours) => {
    if (hours === 0) return colors.disabled;
    if (hours < 0.5) return `${colors.paleBlue}40`;
    if (hours < 1) return `${colors.paleBlue}60`;
    if (hours < 2) return `${colors.secondary}60`;
    if (hours < 3) return `${colors.secondary}80`;
    return colors.secondary;
  };

  // Get intensity level text
  const getIntensityLevel = (hours) => {
    if (hours === 0) return 'No Study';
    if (hours < 0.5) return 'Light';
    if (hours < 1) return 'Moderate';
    if (hours < 2) return 'Active';
    if (hours < 3) return 'Intensive';
    return 'Peak';
  };

  // Handle cell press
  const handleCellPress = (day, hour, hours) => {
    setSelectedCell({
      day,
      hour,
      hours,
      timeSlot: timeSlots[hour],
      dayName: daysOfWeek[day],
      intensity: getIntensityLevel(hours)
    });
    setShowDetails(true);
    
    if (onCellPress) {
      onCellPress({ day, hour, hours });
    }
  };

  // Render heatmap grid
  const renderHeatmapGrid = () => (
    <View style={styles.heatmapContainer}>
      {/* Time labels header */}
      <View style={styles.headerRow}>
        <View style={styles.cornerCell} />
        {timeSlots.filter((_, index) => index % 2 === 0).map((timeSlot, index) => (
          <Text key={index} style={styles.timeLabel}>
            {timeSlot}
          </Text>
        ))}
      </View>

      {/* Heatmap rows */}
      {daysOfWeek.map((day, dayIndex) => (
        <View key={dayIndex} style={styles.heatmapRow}>
          <Text style={styles.dayLabel}>{day}</Text>
          {timeSlots.map((timeSlot, hourIndex) => {
            const cellData = data.heatmapData.find(
              item => item.day === dayIndex && item.hour === hourIndex
            );
            const hours = cellData ? cellData.hours : 0;
            
            return (
              <TouchableOpacity
                key={hourIndex}
                style={[
                  styles.heatmapCell,
                  { backgroundColor: getIntensityColor(hours) }
                ]}
                onPress={() => handleCellPress(dayIndex, hourIndex, hours)}
              >
                {hours > 0 && (
                  <Text style={styles.cellText}>
                    {hours.toFixed(1)}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );

  // Render intensity legend
  const renderIntensityLegend = () => (
    <View style={styles.legendContainer}>
      <Text variant="bodySmall" style={styles.legendTitle}>Study Intensity</Text>
      <View style={styles.legendRow}>
        {[
          { level: 'None', color: colors.disabled, hours: 0 },
          { level: 'Light', color: `${colors.paleBlue}40`, hours: 0.5 },
          { level: 'Moderate', color: `${colors.paleBlue}60`, hours: 1 },
          { level: 'Active', color: `${colors.secondary}60`, hours: 2 },
          { level: 'Peak', color: colors.secondary, hours: 3 }
        ].map((item, index) => (
          <View key={index} style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: item.color }]} />
            <Text variant="bodySmall" style={styles.legendText}>
              {item.level}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );

  // Render productivity insights
  const renderProductivityInsights = () => {
    const insights = data.insights || [];
    
    return (
      <View style={styles.insightsContainer}>
        <Text variant="titleSmall" style={styles.insightsTitle}>Productivity Insights</Text>
        {insights.map((insight, index) => (
          <View key={index} style={styles.insightItem}>
            <Text variant="bodyMedium" style={styles.insightText}>
              {insight.icon} {insight.message}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <>
      <BaseChart title={title} style={style}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {renderHeatmapGrid()}
        </ScrollView>
        
        {renderIntensityLegend()}
        {renderProductivityInsights()}
      </BaseChart>

      {/* Cell Details Modal */}
      <Portal>
        <Modal
          visible={showDetails}
          onDismiss={() => setShowDetails(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Surface style={styles.modalContent}>
            <Text variant="titleLarge" style={styles.modalTitle}>
              Study Session Details
            </Text>
            
            {selectedCell && (
              <View style={styles.detailsContainer}>
                <View style={styles.sessionInfo}>
                  <Text variant="headlineSmall" style={styles.sessionDay}>
                    {selectedCell.dayName}
                  </Text>
                  <Text variant="bodyLarge" style={styles.sessionTime}>
                    {selectedCell.timeSlot}
                  </Text>
                </View>
                
                <View style={styles.sessionStats}>
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.primary }]}>
                      {selectedCell.hours.toFixed(1)}h
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Study Hours</Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Text variant="headlineMedium" style={[styles.statValue, { color: colors.secondary }]}>
                      {selectedCell.intensity}
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Intensity</Text>
                  </View>
                </View>
                
                {/* Additional session details if available */}
                {data.sessionDetails && data.sessionDetails[selectedCell.day] && 
                 data.sessionDetails[selectedCell.day][selectedCell.hour] && (
                  <View style={styles.sessionDetails}>
                    <Text variant="titleSmall" style={styles.detailsTitle}>Session Activities</Text>
                    {data.sessionDetails[selectedCell.day][selectedCell.hour].activities.map((activity, index) => (
                      <Text key={index} variant="bodySmall" style={styles.activityItem}>
                        • {activity.subject}: {activity.task} ({activity.duration}min)
                      </Text>
                    ))}
                  </View>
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
  heatmapContainer: {
    paddingVertical: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cornerCell: {
    width: 40,
    height: 20,
  },
  timeLabel: {
    width: 30,
    fontSize: 9,
    color: colors.placeholder,
    textAlign: 'center',
    transform: [{ rotate: '-45deg' }],
  },
  heatmapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  dayLabel: {
    width: 40,
    fontSize: 11,
    color: colors.text,
    fontWeight: '500',
    textAlign: 'right',
    paddingRight: 8,
  },
  heatmapCell: {
    width: 15,
    height: 15,
    marginHorizontal: 1,
    borderRadius: 2,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: colors.disabled,
  },
  cellText: {
    fontSize: 6,
    color: colors.text,
    fontWeight: 'bold',
  },
  legendContainer: {
    marginTop: 16,
    paddingHorizontal: 8,
  },
  legendTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  legendItem: {
    alignItems: 'center',
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 2,
    marginBottom: 4,
    borderWidth: 0.5,
    borderColor: colors.disabled,
  },
  legendText: {
    color: colors.placeholder,
    fontSize: 9,
  },
  insightsContainer: {
    marginTop: 16,
    paddingHorizontal: 8,
  },
  insightsTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  insightItem: {
    backgroundColor: colors.paleBlue,
    padding: 8,
    borderRadius: 6,
    marginBottom: 4,
  },
  insightText: {
    color: colors.text,
    fontSize: 12,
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
    marginBottom: 20,
  },
  sessionInfo: {
    alignItems: 'center',
    marginBottom: 16,
  },
  sessionDay: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  sessionTime: {
    color: colors.placeholder,
  },
  sessionStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
    minWidth: 80,
  },
  statValue: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    color: colors.placeholder,
  },
  sessionDetails: {
    marginTop: 16,
  },
  detailsTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  activityItem: {
    color: colors.placeholder,
    marginBottom: 4,
    paddingLeft: 8,
  },
  modalButton: {
    marginTop: 12,
  },
});

export default StudyPatternHeatmapChart;