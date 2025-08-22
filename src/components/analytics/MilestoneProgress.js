import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Surface, Card, ProgressBar, Chip } from 'react-native-paper';
import { colors, commonStyles } from '../../utils/theme';

const MilestoneProgress = ({ 
  milestones = [], 
  compact = false,
  showProgress = true,
  onMilestonePress = () => {} 
}) => {
  const getMilestoneIcon = (type) => {
    const icons = {
      health: '💪',
      education: '📚',
      consistency: '🔥',
      improvement: '📈',
      goal: '🎯',
      streak: '⚡',
      mastery: '🏆',
      dedication: '🎖️'
    };
    return icons[type] || '🎯';
  };

  const getMilestoneColor = (status) => {
    switch (status) {
      case 'completed':
        return colors.success;
      case 'in_progress':
        return colors.primary;
      case 'upcoming':
        return colors.placeholder;
      case 'overdue':
        return colors.error;
      default:
        return colors.placeholder;
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 100) return colors.success;
    if (progress >= 75) return colors.primary;
    if (progress >= 50) return colors.secondary;
    if (progress >= 25) return colors.accent;
    return colors.placeholder;
  };

  const formatTimeRemaining = (targetDate) => {
    const now = new Date();
    const target = new Date(targetDate);
    const diffTime = target - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Due today';
    if (diffDays === 1) return '1 day left';
    if (diffDays <= 7) return `${diffDays} days left`;
    if (diffDays <= 30) return `${Math.ceil(diffDays / 7)} weeks left`;
    return `${Math.ceil(diffDays / 30)} months left`;
  };

  if (milestones.length === 0) {
    return (
      <Surface style={[styles.emptyContainer, compact && styles.compactEmpty]}>
        <Text style={styles.emptyIcon}>🎯</Text>
        <Text variant="titleMedium" style={styles.emptyTitle}>
          No Milestones Set
        </Text>
        <Text variant="bodyMedium" style={styles.emptyText}>
          Create milestones to track your progress towards bigger goals.
        </Text>
      </Surface>
    );
  }

  return (
    <View style={[styles.container, compact && styles.compactContainer]}>
      <ScrollView 
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={compact && styles.compactScrollContent}
      >
        {milestones.map((milestone, index) => (
          <Card 
            key={milestone.id || index} 
            style={[styles.milestoneCard, compact && styles.compactCard]}
            onPress={() => onMilestonePress(milestone)}
          >
            <Card.Content style={[styles.cardContent, compact && styles.compactCardContent]}>
              {/* Milestone Header */}
              <View style={styles.milestoneHeader}>
                <View style={styles.titleRow}>
                  <Text style={styles.milestoneIcon}>
                    {getMilestoneIcon(milestone.type)}
                  </Text>
                  <View style={styles.titleContainer}>
                    <Text 
                      variant={compact ? "titleSmall" : "titleMedium"} 
                      style={styles.milestoneTitle}
                      numberOfLines={compact ? 1 : 2}
                    >
                      {milestone.title}
                    </Text>
                    {milestone.category && (
                      <Text variant="bodySmall" style={styles.milestoneCategory}>
                        {milestone.category}
                      </Text>
                    )}
                  </View>
                </View>
                
                <View style={styles.statusContainer}>
                  <Chip 
                    style={[
                      styles.statusChip, 
                      { backgroundColor: getMilestoneColor(milestone.status) },
                      compact && styles.compactChip
                    ]}
                    textStyle={[styles.statusText, compact && styles.compactStatusText]}
                    compact
                  >
                    {milestone.status.replace('_', ' ').toUpperCase()}
                  </Chip>
                </View>
              </View>

              {/* Progress Section */}
              {showProgress && milestone.progress !== undefined && (
                <View style={styles.progressSection}>
                  <View style={styles.progressHeader}>
                    <Text variant="bodySmall" style={styles.progressLabel}>
                      Progress
                    </Text>
                    <Text variant="bodySmall" style={styles.progressValue}>
                      {milestone.current || 0} / {milestone.target} {milestone.unit || ''}
                    </Text>
                  </View>
                  
                  <ProgressBar
                    progress={milestone.progress / 100}
                    color={getProgressColor(milestone.progress)}
                    style={styles.progressBar}
                  />
                  
                  <View style={styles.progressFooter}>
                    <Text variant="bodySmall" style={styles.progressPercentage}>
                      {Math.round(milestone.progress)}% complete
                    </Text>
                    {milestone.targetDate && (
                      <Text 
                        variant="bodySmall" 
                        style={[
                          styles.timeRemaining,
                          milestone.status === 'overdue' && styles.overdueText
                        ]}
                      >
                        {formatTimeRemaining(milestone.targetDate)}
                      </Text>
                    )}
                  </View>
                </View>
              )}

              {/* Description */}
              {!compact && milestone.description && (
                <Text variant="bodyMedium" style={styles.milestoneDescription}>
                  {milestone.description}
                </Text>
              )}

              {/* Rewards/Benefits */}
              {!compact && milestone.reward && (
                <View style={styles.rewardContainer}>
                  <Text variant="bodySmall" style={styles.rewardLabel}>
                    🎁 Reward:
                  </Text>
                  <Text variant="bodySmall" style={styles.rewardText}>
                    {milestone.reward}
                  </Text>
                </View>
              )}

              {/* Sub-milestones */}
              {!compact && milestone.subMilestones && milestone.subMilestones.length > 0 && (
                <View style={styles.subMilestonesContainer}>
                  <Text variant="bodySmall" style={styles.subMilestonesLabel}>
                    Sub-goals:
                  </Text>
                  {milestone.subMilestones.map((sub, subIndex) => (
                    <View key={subIndex} style={styles.subMilestone}>
                      <Text style={styles.subMilestoneIcon}>
                        {sub.completed ? '✅' : '⭕'}
                      </Text>
                      <Text 
                        variant="bodySmall" 
                        style={[
                          styles.subMilestoneText,
                          sub.completed && styles.completedText
                        ]}
                      >
                        {sub.title}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </Card.Content>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  compactContainer: {
    maxHeight: 300,
  },
  scrollContainer: {
    flex: 1,
  },
  compactScrollContent: {
    paddingBottom: 16,
  },
  emptyContainer: {
    padding: 32,
    margin: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
    alignItems: 'center',
  },
  compactEmpty: {
    padding: 20,
    margin: 8,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    color: colors.placeholder,
    textAlign: 'center',
    lineHeight: 20,
  },
  milestoneCard: {
    margin: 16,
    marginTop: 8,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  compactCard: {
    margin: 8,
    marginTop: 4,
  },
  cardContent: {
    padding: 16,
  },
  compactCardContent: {
    padding: 12,
  },
  milestoneHeader: {
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  milestoneIcon: {
    fontSize: 24,
    marginRight: 12,
    marginTop: 2,
  },
  titleContainer: {
    flex: 1,
  },
  milestoneTitle: {
    color: colors.text,
    fontWeight: '600',
    marginBottom: 2,
  },
  milestoneCategory: {
    color: colors.placeholder,
    textTransform: 'uppercase',
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusChip: {
    height: 24,
  },
  compactChip: {
    height: 20,
  },
  statusText: {
    color: colors.background,
    fontSize: 10,
    fontWeight: 'bold',
  },
  compactStatusText: {
    fontSize: 8,
  },
  progressSection: {
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    color: colors.text,
    fontWeight: '500',
  },
  progressValue: {
    color: colors.placeholder,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceVariant,
    marginBottom: 8,
  },
  progressFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressPercentage: {
    color: colors.primary,
    fontWeight: '500',
  },
  timeRemaining: {
    color: colors.placeholder,
  },
  overdueText: {
    color: colors.error,
    fontWeight: '500',
  },
  milestoneDescription: {
    color: colors.text,
    lineHeight: 20,
    marginBottom: 12,
  },
  rewardContainer: {
    backgroundColor: colors.primaryContainer,
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
  },
  rewardLabel: {
    color: colors.primary,
    fontWeight: '500',
    marginBottom: 2,
  },
  rewardText: {
    color: colors.text,
  },
  subMilestonesContainer: {
    marginTop: 8,
  },
  subMilestonesLabel: {
    color: colors.text,
    fontWeight: '500',
    marginBottom: 8,
  },
  subMilestone: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  subMilestoneIcon: {
    fontSize: 12,
    marginRight: 8,
  },
  subMilestoneText: {
    color: colors.text,
    flex: 1,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: colors.placeholder,
  },
});

export default MilestoneProgress;