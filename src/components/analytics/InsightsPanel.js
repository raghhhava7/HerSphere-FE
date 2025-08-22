import React, { useState, useMemo } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Surface, Card, Button, Chip, IconButton, Menu, Divider } from 'react-native-paper';
import { colors, commonStyles } from '../../utils/theme';

const InsightsPanel = ({ 
  insights = [], 
  loading = false, 
  error = null, 
  onActionPress = () => {},
  onRefresh = () => {},
  showFilters = true,
  showSorting = true,
  compact = false 
}) => {
  const [filterMenuVisible, setFilterMenuVisible] = useState(false);
  const [sortMenuVisible, setSortMenuVisible] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState({
    type: 'all',
    priority: 'all',
    actionable: 'all'
  });
  const [sortBy, setSortBy] = useState('priority'); // priority, date, type

  // Filter and sort insights
  const processedInsights = useMemo(() => {
    let filtered = insights;

    // Apply filters
    if (selectedFilters.type !== 'all') {
      filtered = filtered.filter(insight => insight.type === selectedFilters.type);
    }
    if (selectedFilters.priority !== 'all') {
      filtered = filtered.filter(insight => insight.priority === selectedFilters.priority);
    }
    if (selectedFilters.actionable !== 'all') {
      const isActionable = selectedFilters.actionable === 'actionable';
      filtered = filtered.filter(insight => insight.actionable === isActionable);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'date':
          return new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now());
        case 'type':
          return a.type.localeCompare(b.type);
        default:
          return 0;
      }
    });

    return filtered;
  }, [insights, selectedFilters, sortBy]);

  // Get insight type icon
  const getInsightIcon = (type) => {
    const icons = {
      achievement: '🏆',
      milestone: '🔥',
      recommendation: '💡',
      pattern: '📊',
      warning: '⚠️',
      celebration: '🎉',
      reminder: '⏰',
      trend: '📈'
    };
    return icons[type] || '📋';
  };

  // Get priority color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return colors.error;
      case 'medium':
        return colors.secondary;
      case 'low':
        return colors.success;
      default:
        return colors.placeholder;
    }
  };

  // Get type color
  const getTypeColor = (type) => {
    switch (type) {
      case 'achievement':
      case 'milestone':
      case 'celebration':
        return colors.success;
      case 'recommendation':
      case 'pattern':
      case 'trend':
        return colors.primary;
      case 'warning':
      case 'reminder':
        return colors.error;
      default:
        return colors.placeholder;
    }
  };

  // Get insight categories summary
  const getInsightsSummary = () => {
    const summary = {
      achievements: insights.filter(i => ['achievement', 'milestone', 'celebration'].includes(i.type)).length,
      recommendations: insights.filter(i => ['recommendation', 'pattern', 'trend'].includes(i.type)).length,
      alerts: insights.filter(i => ['warning', 'reminder'].includes(i.type)).length,
      actionable: insights.filter(i => i.actionable).length
    };
    return summary;
  };

  const summary = getInsightsSummary();

  if (loading) {
    return (
      <View style={[styles.container, compact && styles.compactContainer]}>
        <Surface style={styles.loadingContainer}>
          <Text variant="bodyMedium" style={styles.loadingText}>
            Loading insights...
          </Text>
        </Surface>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, compact && styles.compactContainer]}>
        <Surface style={styles.errorContainer}>
          <Text variant="bodyMedium" style={styles.errorText}>
            {error}
          </Text>
          <Button mode="outlined" onPress={onRefresh} style={styles.retryButton}>
            Retry
          </Button>
        </Surface>
      </View>
    );
  }

  if (insights.length === 0) {
    return (
      <View style={[styles.container, compact && styles.compactContainer]}>
        <Surface style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🔍</Text>
          <Text variant="titleMedium" style={styles.emptyTitle}>
            No Insights Available
          </Text>
          <Text variant="bodyMedium" style={styles.emptyText}>
            Keep tracking your activities to generate personalized insights and recommendations.
          </Text>
        </Surface>
      </View>
    );
  }

  return (
    <View style={[styles.container, compact && styles.compactContainer]}>
      {/* Header with filters and sorting */}
      {!compact && (
        <Surface style={styles.headerContainer}>
          <View style={styles.headerRow}>
            <View style={styles.titleContainer}>
              <Text variant="titleLarge" style={styles.sectionTitle}>
                Personalized Insights
              </Text>
              <Text variant="bodySmall" style={styles.subtitle}>
                {processedInsights.length} of {insights.length} insights
              </Text>
            </View>
            
            {(showFilters || showSorting) && (
              <View style={styles.controlsContainer}>
                {showFilters && (
                  <Menu
                    visible={filterMenuVisible}
                    onDismiss={() => setFilterMenuVisible(false)}
                    anchor={
                      <IconButton
                        icon="filter-variant"
                        size={20}
                        onPress={() => setFilterMenuVisible(true)}
                        style={styles.controlButton}
                      />
                    }
                  >
                    <Menu.Item
                      title="All Types"
                      onPress={() => {
                        setSelectedFilters(prev => ({ ...prev, type: 'all' }));
                        setFilterMenuVisible(false);
                      }}
                      leadingIcon={selectedFilters.type === 'all' ? 'check' : undefined}
                    />
                    <Menu.Item
                      title="Achievements"
                      onPress={() => {
                        setSelectedFilters(prev => ({ ...prev, type: 'achievement' }));
                        setFilterMenuVisible(false);
                      }}
                      leadingIcon={selectedFilters.type === 'achievement' ? 'check' : undefined}
                    />
                    <Menu.Item
                      title="Recommendations"
                      onPress={() => {
                        setSelectedFilters(prev => ({ ...prev, type: 'recommendation' }));
                        setFilterMenuVisible(false);
                      }}
                      leadingIcon={selectedFilters.type === 'recommendation' ? 'check' : undefined}
                    />
                    <Menu.Item
                      title="Warnings"
                      onPress={() => {
                        setSelectedFilters(prev => ({ ...prev, type: 'warning' }));
                        setFilterMenuVisible(false);
                      }}
                      leadingIcon={selectedFilters.type === 'warning' ? 'check' : undefined}
                    />
                    <Divider />
                    <Menu.Item
                      title="Actionable Only"
                      onPress={() => {
                        setSelectedFilters(prev => ({ ...prev, actionable: 'actionable' }));
                        setFilterMenuVisible(false);
                      }}
                      leadingIcon={selectedFilters.actionable === 'actionable' ? 'check' : undefined}
                    />
                  </Menu>
                )}
                
                {showSorting && (
                  <Menu
                    visible={sortMenuVisible}
                    onDismiss={() => setSortMenuVisible(false)}
                    anchor={
                      <IconButton
                        icon="sort"
                        size={20}
                        onPress={() => setSortMenuVisible(true)}
                        style={styles.controlButton}
                      />
                    }
                  >
                    <Menu.Item
                      title="By Priority"
                      onPress={() => {
                        setSortBy('priority');
                        setSortMenuVisible(false);
                      }}
                      leadingIcon={sortBy === 'priority' ? 'check' : undefined}
                    />
                    <Menu.Item
                      title="By Date"
                      onPress={() => {
                        setSortBy('date');
                        setSortMenuVisible(false);
                      }}
                      leadingIcon={sortBy === 'date' ? 'check' : undefined}
                    />
                    <Menu.Item
                      title="By Type"
                      onPress={() => {
                        setSortBy('type');
                        setSortMenuVisible(false);
                      }}
                      leadingIcon={sortBy === 'type' ? 'check' : undefined}
                    />
                  </Menu>
                )}
              </View>
            )}
          </View>
        </Surface>
      )}

      <ScrollView 
        style={styles.scrollContainer} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={compact && styles.compactScrollContent}
      >
        {/* Insights List */}
        {processedInsights.map((insight, index) => (
          <Card key={insight.id || index} style={[styles.insightCard, compact && styles.compactCard]}>
            <Card.Content style={[styles.cardContent, compact && styles.compactCardContent]}>
              <View style={styles.insightHeader}>
                <View style={styles.titleRow}>
                  <Text style={styles.insightIcon}>{getInsightIcon(insight.type)}</Text>
                  <Text 
                    variant={compact ? "titleSmall" : "titleMedium"} 
                    style={styles.insightTitle}
                    numberOfLines={compact ? 1 : undefined}
                  >
                    {insight.title}
                  </Text>
                </View>
                <View style={styles.chipContainer}>
                  <Chip 
                    style={[
                      styles.priorityChip, 
                      { backgroundColor: getPriorityColor(insight.priority) },
                      compact && styles.compactChip
                    ]}
                    textStyle={[styles.chipText, compact && styles.compactChipText]}
                    compact
                  >
                    {insight.priority.toUpperCase()}
                  </Chip>
                  {!compact && (
                    <Chip 
                      style={[styles.typeChip, { backgroundColor: getTypeColor(insight.type) }]}
                      textStyle={styles.chipText}
                      compact
                    >
                      {insight.type.toUpperCase()}
                    </Chip>
                  )}
                </View>
              </View>
              
              <Text 
                variant="bodyMedium" 
                style={styles.insightDescription}
                numberOfLines={compact ? 2 : undefined}
              >
                {insight.description}
              </Text>
              
              {insight.actionable && insight.action && (
                <Button
                  mode="outlined"
                  onPress={() => onActionPress(insight)}
                  style={[styles.actionButton, compact && styles.compactActionButton]}
                  labelStyle={[styles.actionButtonLabel, compact && styles.compactActionButtonLabel]}
                  compact={compact}
                >
                  {insight.action}
                </Button>
              )}
            </Card.Content>
          </Card>
        ))}

        {/* Summary Stats */}
        {!compact && (
          <Surface style={styles.summaryContainer}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Insights Summary
            </Text>
            
            <View style={styles.summaryRow}>
              <TouchableOpacity 
                style={styles.summaryItem}
                onPress={() => setSelectedFilters(prev => ({ ...prev, type: 'achievement' }))}
              >
                <Text variant="headlineSmall" style={[styles.summaryValue, { color: colors.success }]}>
                  {summary.achievements}
                </Text>
                <Text variant="bodySmall" style={styles.summaryLabel}>
                  Achievements
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.summaryItem}
                onPress={() => setSelectedFilters(prev => ({ ...prev, type: 'recommendation' }))}
              >
                <Text variant="headlineSmall" style={[styles.summaryValue, { color: colors.primary }]}>
                  {summary.recommendations}
                </Text>
                <Text variant="bodySmall" style={styles.summaryLabel}>
                  Recommendations
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.summaryItem}
                onPress={() => setSelectedFilters(prev => ({ ...prev, type: 'warning' }))}
              >
                <Text variant="headlineSmall" style={[styles.summaryValue, { color: colors.error }]}>
                  {summary.alerts}
                </Text>
                <Text variant="bodySmall" style={styles.summaryLabel}>
                  Alerts
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.summaryItem}
                onPress={() => setSelectedFilters(prev => ({ ...prev, actionable: 'actionable' }))}
              >
                <Text variant="headlineSmall" style={[styles.summaryValue, { color: colors.secondary }]}>
                  {summary.actionable}
                </Text>
                <Text variant="bodySmall" style={styles.summaryLabel}>
                  Actionable
                </Text>
              </TouchableOpacity>
            </View>
          </Surface>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  compactContainer: {
    maxHeight: 400,
  },
  loadingContainer: {
    padding: 20,
    margin: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
    alignItems: 'center',
  },
  loadingText: {
    color: colors.placeholder,
    textAlign: 'center',
  },
  errorContainer: {
    margin: 16,
    padding: 20,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
    alignItems: 'center',
  },
  errorText: {
    color: colors.error,
    textAlign: 'center',
    marginBottom: 12,
  },
  retryButton: {
    borderColor: colors.primary,
  },
  emptyContainer: {
    margin: 16,
    padding: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
    alignItems: 'center',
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
  headerContainer: {
    margin: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleContainer: {
    flex: 1,
  },
  sectionTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    color: colors.placeholder,
  },
  controlsContainer: {
    flexDirection: 'row',
  },
  controlButton: {
    margin: 0,
  },
  scrollContainer: {
    flex: 1,
  },
  compactScrollContent: {
    paddingBottom: 16,
  },
  insightCard: {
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
  insightHeader: {
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    flex: 1,
  },
  insightIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  insightTitle: {
    flex: 1,
    color: colors.text,
    fontWeight: '500',
  },
  chipContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  priorityChip: {
    height: 24,
  },
  compactChip: {
    height: 20,
  },
  typeChip: {
    height: 24,
  },
  chipText: {
    color: colors.background,
    fontSize: 10,
    fontWeight: 'bold',
  },
  compactChipText: {
    fontSize: 8,
  },
  insightDescription: {
    color: colors.text,
    lineHeight: 20,
    marginBottom: 12,
  },
  actionButton: {
    borderColor: colors.primary,
    marginTop: 8,
  },
  compactActionButton: {
    marginTop: 6,
  },
  actionButtonLabel: {
    color: colors.primary,
    fontSize: 12,
  },
  compactActionButtonLabel: {
    fontSize: 10,
  },
  summaryContainer: {
    margin: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 12,
  },
  summaryItem: {
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
  },
  summaryValue: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  summaryLabel: {
    color: colors.placeholder,
    textAlign: 'center',
    fontSize: 11,
  },
});

export default InsightsPanel;