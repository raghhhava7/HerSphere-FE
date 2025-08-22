import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Surface, Button } from 'react-native-paper';
import { colors } from '../../utils/theme';

/**
 * Empty state component for analytics when insufficient data is available
 * Provides helpful guidance and actions for users
 */
const EmptyStateComponent = ({ 
  title = "No Data Available",
  message = "Start tracking to see your analytics",
  icon = "📊",
  actionText = null,
  onActionPress = null,
  suggestions = [],
  style = {}
}) => {
  return (
    <Surface style={[styles.container, style]}>
      <View style={styles.content}>
        {/* Icon */}
        <Text style={styles.icon}>{icon}</Text>
        
        {/* Title */}
        <Text variant="titleLarge" style={styles.title}>
          {title}
        </Text>
        
        {/* Message */}
        <Text variant="bodyMedium" style={styles.message}>
          {message}
        </Text>
        
        {/* Suggestions */}
        {suggestions.length > 0 && (
          <View style={styles.suggestionsContainer}>
            <Text variant="titleMedium" style={styles.suggestionsTitle}>
              💡 Getting Started:
            </Text>
            {suggestions.map((suggestion, index) => (
              <View key={index} style={styles.suggestionItem}>
                <Text variant="bodySmall" style={styles.suggestionText}>
                  • {suggestion}
                </Text>
              </View>
            ))}
          </View>
        )}
        
        {/* Action Button */}
        {actionText && onActionPress && (
          <Button
            mode="contained"
            onPress={onActionPress}
            style={styles.actionButton}
            contentStyle={styles.actionButtonContent}
          >
            {actionText}
          </Button>
        )}
      </View>
    </Surface>
  );
};

/**
 * Specific empty state components for different analytics sections
 */

export const WaterIntakeEmptyState = ({ onActionPress }) => (
  <EmptyStateComponent
    title="No Water Intake Data"
    message="Start logging your daily water consumption to track hydration patterns"
    icon="💧"
    actionText="Log Water Intake"
    onActionPress={onActionPress}
    suggestions={[
      "Set a daily water goal (recommended: 2L)",
      "Log water intake throughout the day",
      "Use reminders to stay consistent",
      "Track for at least a week to see trends"
    ]}
  />
);

export const ExerciseEmptyState = ({ onActionPress }) => (
  <EmptyStateComponent
    title="No Exercise Data"
    message="Start tracking your physical activities to monitor fitness progress"
    icon="🏃‍♂️"
    actionText="Log Exercise"
    onActionPress={onActionPress}
    suggestions={[
      "Record daily step counts",
      "Log different types of activities",
      "Track workout duration and intensity",
      "Maintain consistency for better insights"
    ]}
  />
);

export const PeriodTrackingEmptyState = ({ onActionPress }) => (
  <EmptyStateComponent
    title="No Period Data"
    message="Track your menstrual cycle to understand patterns and predict future cycles"
    icon="🌸"
    actionText="Start Tracking"
    onActionPress={onActionPress}
    suggestions={[
      "Log your period start and end dates",
      "Record symptoms and flow intensity",
      "Track for 2-3 cycles for accurate predictions",
      "Note any irregularities or concerns"
    ]}
  />
);

export const DigestiveHealthEmptyState = ({ onActionPress }) => (
  <EmptyStateComponent
    title="No Digestive Health Data"
    message="Monitor your digestive patterns for better health insights"
    icon="🚽"
    actionText="Start Logging"
    onActionPress={onActionPress}
    suggestions={[
      "Track daily bowel movements",
      "Note consistency and any discomfort",
      "Record dietary factors that may affect digestion",
      "Aim for regular tracking to identify patterns"
    ]}
  />
);

export const MeditationEmptyState = ({ onActionPress }) => (
  <EmptyStateComponent
    title="No Meditation Data"
    message="Begin your Shambhavi Kriya practice journey and track your spiritual growth"
    icon="🧘‍♀️"
    actionText="Log Session"
    onActionPress={onActionPress}
    suggestions={[
      "Start with short 10-15 minute sessions",
      "Practice consistently, even if briefly",
      "Track duration and any experiences",
      "Build up to longer sessions gradually"
    ]}
  />
);

export const TypingPracticeEmptyState = ({ onActionPress }) => (
  <EmptyStateComponent
    title="No Typing Practice Data"
    message="Start practicing to improve your typing speed and accuracy"
    icon="⌨️"
    actionText="Start Practice"
    onActionPress={onActionPress}
    suggestions={[
      "Practice regularly for 10-15 minutes daily",
      "Focus on accuracy before speed",
      "Use proper finger positioning",
      "Track progress over time for motivation"
    ]}
  />
);

export const ComparisonEmptyState = ({ onActionPress }) => (
  <EmptyStateComponent
    title="Insufficient Data for Comparison"
    message="You need data from at least two time periods to see comparisons"
    icon="📊"
    actionText="Continue Tracking"
    onActionPress={onActionPress}
    suggestions={[
      "Keep logging your daily activities",
      "Wait for more data to accumulate",
      "Comparisons will appear after 2+ weeks of tracking",
      "Consistency is key for meaningful insights"
    ]}
  />
);

const styles = StyleSheet.create({
  container: {
    margin: 16,
    padding: 24,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    maxWidth: 300,
  },
  icon: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: {
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: 'bold',
  },
  message: {
    color: colors.placeholder,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  suggestionsContainer: {
    width: '100%',
    marginBottom: 20,
  },
  suggestionsTitle: {
    color: colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  suggestionItem: {
    marginBottom: 6,
  },
  suggestionText: {
    color: colors.text,
    lineHeight: 18,
  },
  actionButton: {
    marginTop: 8,
  },
  actionButtonContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});

export default EmptyStateComponent;