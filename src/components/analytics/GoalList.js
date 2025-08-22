import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { 
  Text, 
  Surface, 
  Card, 
  Button, 
  IconButton, 
  Menu, 
  Chip,
  ProgressBar,
  Badge
} from 'react-native-paper';
import { colors, commonStyles } from '../../utils/theme';

const GoalList = ({ 
  goals = [], 
  onEditGoal, 
  onDeleteGoal, 
  onToggleGoalStatus,
  loading = false 
}) => {
  const [menuVisible, setMenuVisible] = useState({});

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return colors.success;
      case 'active':
        return colors.primary;
      case 'paused':
        return colors.secondary;
      case 'failed':
        return colors.error;
      default:
        return colors.placeholder;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return 'check-circle';
      case 'active':
        return 'play-circle';
      case 'paused':
        return 'pause-circle';
      case 'failed':
        return 'close-circle';
      default:
        return 'help-circle';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'health':
        return '💪';
      case 'education':
        return '📚';
      case 'personal':
        return '🎯';
      default:
        return '⭐';
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 0.9) return colors.success;
    if (progress >= 0.7) return colors.primary;
    if (progress >= 0.5) return colors.secondary;
    return colors.error;
  };

  const formatMetricValue = (value, metric) => {
    switch (metric) {
      case 'water_intake':
        return `${value}ml`;
      case 'study_hours':
        return `${value}h`;
      case 'completion_rate':
        return `${value}%`;
      case 'steps':
        return `${value.toLocaleString()}`;
      case 'exercise_sessions':
        return `${value} sessions`;
      case 'sleep_hours':
        return `${value}h`;
      case 'meditation_minutes':
        return `${value}min`;
      case 'tasks_completed':
        return `${value} tasks`;
      case 'reading_pages':
        return `${value} pages`;
      case 'habit_streak':
        return `${value} days`;
      case 'productivity_score':
        return `${value} pts`;
      default:
        return value.toString();
    }
  };

  const getDaysUntilDeadline = (deadline) => {
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getDeadlineStatus = (deadline) => {
    const daysLeft = getDaysUntilDeadline(deadline);
    if (daysLeft < 0) return { text: 'Overdue', color: colors.error };
    if (daysLeft === 0) return { text: 'Due Today', color: colors.error };
    if (daysLeft <= 3) return { text: `${daysLeft} days left`, color: colors.warning };
    if (daysLeft <= 7) return { text: `${daysLeft} days left`, color: colors.secondary };
    return { text: `${daysLeft} days left`, color: colors.placeholder };
  };

  const handleMenuToggle = (goalId) => {
    setMenuVisible(prev => ({
      ...prev,
      [goalId]: !prev[goalId]
    }));
  };

  const handleDeleteGoal = (goal) => {
    Alert.alert(
      'Delete Goal',
      `Are you sure you want to delete "${goal.title}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => onDeleteGoal(goal.id)
        }
      ]
    );
  };

  const handleStatusToggle = (goal) => {
    const newStatus = goal.status === 'active' ? 'paused' : 'active';
    onToggleGoalStatus(goal.id, newStatus);
  };

  if (loading) {
    return (
      <Surface style={styles.loadingContainer}>
        <Text variant="bodyMedium" style={styles.loadingText}>
          Loading goals...
        </Text>
      </Surface>
    );
  }

  if (goals.length === 0) {
    return (
      <Surface style={styles.emptyContainer}>
        <Text variant="headlineSmall" style={styles.emptyIcon}>🎯</Text>
        <Text variant="titleMedium" style={styles.emptyTitle}>
          No Goals Yet
        </Text>
        <Text variant="bodyMedium" style={styles.emptyText}>
          Create your first goal to start tracking your progress and achievements.
        </Text>
      </Surface>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {goals.map((goal) => {
        const deadlineStatus = getDeadlineStatus(goal.deadline);
        const progressColor = getProgressColor(goal.progress);
        
        return (
          <Card key={goal.id} style={styles.goalCard}>
            <Card.Content style={styles.goalContent}>
              {/* Goal Header */}
              <View style={styles.goalHeader}>
                <View style={styles.goalTitleRow}>
                  <Text style={styles.goalIcon}>{getTypeIcon(goal.type)}</Text>
                  <View style={styles.goalTitleContainer}>
                    <Text variant="titleMedium" style={styles.goalTitle}>
                      {goal.title}
                    </Text>
                    <View style={styles.goalBadges}>
                      <Chip
                        icon={getStatusIcon(goal.status)}
                        style={[styles.statusChip, { backgroundColor: getStatusColor(goal.status) }]}
                        textStyle={styles.statusChipText}
                        compact
                      >
                        {goal.status.toUpperCase()}
                      </Chip>
                      {goal.streak > 0 && (
                        <Badge style={styles.streakBadge}>
                          🔥 {goal.streak}
                        </Badge>
                      )}
                    </View>
                  </View>
                </View>
                
                <Menu
                  visible={menuVisible[goal.id]}
                  onDismiss={() => handleMenuToggle(goal.id)}
                  anchor={
                    <IconButton
                      icon="dots-vertical"
                      size={20}
                      onPress={() => handleMenuToggle(goal.id)}
                    />
                  }
                >
                  <Menu.Item
                    onPress={() => {
                      handleMenuToggle(goal.id);
                      onEditGoal(goal);
                    }}
                    title="Edit"
                    leadingIcon="pencil"
                  />
                  <Menu.Item
                    onPress={() => {
                      handleMenuToggle(goal.id);
                      handleStatusToggle(goal);
                    }}
                    title={goal.status === 'active' ? 'Pause' : 'Resume'}
                    leadingIcon={goal.status === 'active' ? 'pause' : 'play'}
                  />
                  <Menu.Item
                    onPress={() => {
                      handleMenuToggle(goal.id);
                      handleDeleteGoal(goal);
                    }}
                    title="Delete"
                    leadingIcon="delete"
                  />
                </Menu>
              </View>

              {/* Goal Description */}
              <Text variant="bodyMedium" style={styles.goalDescription}>
                {goal.description}
              </Text>

              {/* Progress Section */}
              <View style={styles.progressSection}>
                <View style={styles.progressHeader}>
                  <Text variant="bodyMedium" style={styles.progressLabel}>
                    Progress: {Math.round(goal.progress * 100)}%
                  </Text>
                  <Text variant="bodyMedium" style={styles.progressValue}>
                    {formatMetricValue(goal.current, goal.metric)} / {formatMetricValue(goal.target, goal.metric)}
                  </Text>
                </View>
                <ProgressBar
                  progress={goal.progress}
                  color={progressColor}
                  style={styles.progressBar}
                />
              </View>

              {/* Goal Stats */}
              <View style={styles.goalStats}>
                <View style={styles.goalStat}>
                  <Text variant="bodySmall" style={styles.goalStatLabel}>Deadline</Text>
                  <Text 
                    variant="bodyMedium" 
                    style={[styles.goalStatValue, { color: deadlineStatus.color }]}
                  >
                    {deadlineStatus.text}
                  </Text>
                </View>
                
                {goal.streak > 0 && (
                  <View style={styles.goalStat}>
                    <Text variant="bodySmall" style={styles.goalStatLabel}>Streak</Text>
                    <Text variant="bodyMedium" style={styles.goalStatValue}>
                      {goal.streak} days
                    </Text>
                  </View>
                )}
                
                <View style={styles.goalStat}>
                  <Text variant="bodySmall" style={styles.goalStatLabel}>Type</Text>
                  <Text variant="bodyMedium" style={styles.goalStatValue}>
                    {goal.type.charAt(0).toUpperCase() + goal.type.slice(1)}
                  </Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    ...commonStyles.shadow,
  },
  loadingText: {
    color: colors.placeholder,
    textAlign: 'center',
  },
  emptyContainer: {
    padding: 40,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    ...commonStyles.shadow,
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
  goalCard: {
    marginBottom: 12,
    backgroundColor: colors.background,
    ...commonStyles.shadow,
  },
  goalContent: {
    padding: 16,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  goalTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  goalIcon: {
    fontSize: 24,
    marginRight: 12,
    marginTop: 2,
  },
  goalTitleContainer: {
    flex: 1,
  },
  goalTitle: {
    color: colors.text,
    fontWeight: '600',
    marginBottom: 8,
  },
  goalBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusChip: {
    height: 24,
  },
  statusChipText: {
    color: colors.background,
    fontSize: 10,
    fontWeight: 'bold',
  },
  streakBadge: {
    backgroundColor: colors.warning,
    color: colors.background,
  },
  goalDescription: {
    color: colors.placeholder,
    marginBottom: 16,
    lineHeight: 18,
  },
  progressSection: {
    marginBottom: 16,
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
    fontSize: 12,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.outline,
  },
  goalStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  goalStat: {
    alignItems: 'center',
    flex: 1,
  },
  goalStatLabel: {
    color: colors.placeholder,
    marginBottom: 4,
    textAlign: 'center',
  },
  goalStatValue: {
    color: colors.text,
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default GoalList;