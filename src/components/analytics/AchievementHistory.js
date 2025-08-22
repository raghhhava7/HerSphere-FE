import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Surface, Card, Chip, IconButton, Menu, Divider } from 'react-native-paper';
import { colors, commonStyles } from '../../utils/theme';

const AchievementHistory = ({ 
  achievements = [], 
  compact = false,
  showFilters = true,
  onAchievementPress = () => {} 
}) => {
  const [filterMenuVisible, setFilterMenuVisible] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all'); // all, recent, health, education, milestones

  // Filter achievements based on selected filter
  const filteredAchievements = achievements.filter(achievement => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'recent') {
      const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return new Date(achievement.unlockedAt) >= oneWeekAgo;
    }
    return achievement.category === selectedFilter;
  });

  // Group achievements by date for better organization
  const groupedAchievements = filteredAchievements.reduce((groups, achievement) => {
    const date = new Date(achievement.unlockedAt).toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(achievement);
    return groups;
  }, {});

  const getAchievementIcon = (type) => {
    const icons = {
      milestone: '🏆',
      streak: '🔥',
      goal_completed: '🎯',
      perfect_week: '⭐',
      improvement: '📈',
      consistency: '💪',
      dedication: '🎖️',
      breakthrough: '💎',
      mastery: '👑',
      champion: '🥇',
      first_time: '🌟',
      personal_best: '🚀'
    };
    return icons[type] || '🏆';
  };

  const getBadgeColor = (level) => {
    switch (level) {
      case 'bronze':
        return '#CD7F32';
      case 'silver':
        return '#C0C0C0';
      case 'gold':
        return '#FFD700';
      case 'platinum':
        return '#E5E4E2';
      case 'diamond':
        return '#B9F2FF';
      default:
        return colors.primary;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'health':
        return colors.success;
      case 'education':
        return colors.primary;
      case 'milestones':
        return colors.secondary;
      case 'consistency':
        return colors.accent;
      default:
        return colors.placeholder;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  const getAchievementStats = () => {
    const stats = {
      total: achievements.length,
      thisWeek: 0,
      thisMonth: 0,
      byLevel: { bronze: 0, silver: 0, gold: 0, platinum: 0, diamond: 0 },
      byCategory: { health: 0, education: 0, milestones: 0, consistency: 0 }
    };

    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    achievements.forEach(achievement => {
      const unlockedDate = new Date(achievement.unlockedAt);
      
      if (unlockedDate >= oneWeekAgo) stats.thisWeek++;
      if (unlockedDate >= oneMonthAgo) stats.thisMonth++;
      
      if (stats.byLevel[achievement.level]) {
        stats.byLevel[achievement.level]++;
      }
      
      if (stats.byCategory[achievement.category]) {
        stats.byCategory[achievement.category]++;
      }
    });

    return stats;
  };

  const stats = getAchievementStats();

  if (achievements.length === 0) {
    return (
      <Surface style={[styles.emptyContainer, compact && styles.compactEmpty]}>
        <Text style={styles.emptyIcon}>🏆</Text>
        <Text variant="titleMedium" style={styles.emptyTitle}>
          No Achievements Yet
        </Text>
        <Text variant="bodyMedium" style={styles.emptyText}>
          Keep tracking your activities to unlock your first achievement!
        </Text>
      </Surface>
    );
  }

  return (
    <View style={[styles.container, compact && styles.compactContainer]}>
      {/* Header with stats and filters */}
      {!compact && (
        <Surface style={styles.headerContainer}>
          <View style={styles.headerRow}>
            <View style={styles.titleContainer}>
              <Text variant="titleLarge" style={styles.sectionTitle}>
                Achievement History
              </Text>
              <Text variant="bodySmall" style={styles.subtitle}>
                {filteredAchievements.length} of {achievements.length} achievements
              </Text>
            </View>
            
            {showFilters && (
              <Menu
                visible={filterMenuVisible}
                onDismiss={() => setFilterMenuVisible(false)}
                anchor={
                  <IconButton
                    icon="filter-variant"
                    size={20}
                    onPress={() => setFilterMenuVisible(true)}
                    style={styles.filterButton}
                  />
                }
              >
                <Menu.Item
                  title="All Achievements"
                  onPress={() => {
                    setSelectedFilter('all');
                    setFilterMenuVisible(false);
                  }}
                  leadingIcon={selectedFilter === 'all' ? 'check' : undefined}
                />
                <Menu.Item
                  title="Recent (7 days)"
                  onPress={() => {
                    setSelectedFilter('recent');
                    setFilterMenuVisible(false);
                  }}
                  leadingIcon={selectedFilter === 'recent' ? 'check' : undefined}
                />
                <Divider />
                <Menu.Item
                  title="Health"
                  onPress={() => {
                    setSelectedFilter('health');
                    setFilterMenuVisible(false);
                  }}
                  leadingIcon={selectedFilter === 'health' ? 'check' : undefined}
                />
                <Menu.Item
                  title="Education"
                  onPress={() => {
                    setSelectedFilter('education');
                    setFilterMenuVisible(false);
                  }}
                  leadingIcon={selectedFilter === 'education' ? 'check' : undefined}
                />
                <Menu.Item
                  title="Milestones"
                  onPress={() => {
                    setSelectedFilter('milestones');
                    setFilterMenuVisible(false);
                  }}
                  leadingIcon={selectedFilter === 'milestones' ? 'check' : undefined}
                />
              </Menu>
            )}
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text variant="titleMedium" style={[styles.statValue, { color: colors.primary }]}>
                {stats.total}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>
                Total
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text variant="titleMedium" style={[styles.statValue, { color: colors.success }]}>
                {stats.thisWeek}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>
                This Week
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text variant="titleMedium" style={[styles.statValue, { color: colors.secondary }]}>
                {stats.thisMonth}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>
                This Month
              </Text>
            </View>

            <View style={styles.statItem}>
              <Text variant="titleMedium" style={[styles.statValue, { color: '#FFD700' }]}>
                {stats.byLevel.gold + stats.byLevel.platinum + stats.byLevel.diamond}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>
                Premium
              </Text>
            </View>
          </View>
        </Surface>
      )}

      <ScrollView 
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={compact && styles.compactScrollContent}
      >
        {Object.entries(groupedAchievements).map(([date, dayAchievements]) => (
          <View key={date}>
            {/* Date Header */}
            {!compact && (
              <View style={styles.dateHeader}>
                <Text variant="titleSmall" style={styles.dateText}>
                  {formatDate(date)}
                </Text>
                <View style={styles.dateLine} />
              </View>
            )}

            {/* Achievements for this date */}
            {dayAchievements.map((achievement, index) => (
              <Card 
                key={achievement.id || index} 
                style={[styles.achievementCard, compact && styles.compactCard]}
                onPress={() => onAchievementPress(achievement)}
              >
                <Card.Content style={[styles.cardContent, compact && styles.compactCardContent]}>
                  <View style={styles.achievementRow}>
                    {/* Badge */}
                    <View style={[
                      styles.badge,
                      { backgroundColor: getBadgeColor(achievement.level) },
                      compact && styles.compactBadge
                    ]}>
                      <Text style={[styles.badgeIcon, compact && styles.compactBadgeIcon]}>
                        {getAchievementIcon(achievement.type)}
                      </Text>
                    </View>

                    {/* Achievement Details */}
                    <View style={styles.achievementDetails}>
                      <View style={styles.titleRow}>
                        <Text 
                          variant={compact ? "titleSmall" : "titleMedium"} 
                          style={styles.achievementTitle}
                          numberOfLines={compact ? 1 : 2}
                        >
                          {achievement.title}
                        </Text>
                        <View style={styles.chipContainer}>
                          <Chip 
                            style={[
                              styles.levelChip, 
                              { backgroundColor: getBadgeColor(achievement.level) },
                              compact && styles.compactChip
                            ]}
                            textStyle={[styles.chipText, compact && styles.compactChipText]}
                            compact
                          >
                            {achievement.level.toUpperCase()}
                          </Chip>
                        </View>
                      </View>

                      {!compact && (
                        <Text variant="bodyMedium" style={styles.achievementDescription}>
                          {achievement.description}
                        </Text>
                      )}

                      <View style={styles.metaRow}>
                        <Chip 
                          style={[
                            styles.categoryChip, 
                            { backgroundColor: getCategoryColor(achievement.category) },
                            compact && styles.compactChip
                          ]}
                          textStyle={[styles.chipText, compact && styles.compactChipText]}
                          compact
                        >
                          {achievement.category.toUpperCase()}
                        </Chip>
                        
                        {achievement.points && (
                          <Text variant="bodySmall" style={styles.pointsText}>
                            +{achievement.points} XP
                          </Text>
                        )}
                        
                        {compact && (
                          <Text variant="bodySmall" style={styles.timeText}>
                            {new Date(achievement.unlockedAt).toLocaleDateString()}
                          </Text>
                        )}
                      </View>
                    </View>
                  </View>
                </Card.Content>
              </Card>
            ))}
          </View>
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
    maxHeight: 400,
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
    marginBottom: 16,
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
  filterButton: {
    margin: 0,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    color: colors.placeholder,
    textAlign: 'center',
  },
  scrollContainer: {
    flex: 1,
  },
  compactScrollContent: {
    paddingBottom: 16,
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  dateText: {
    color: colors.text,
    fontWeight: '600',
    marginRight: 12,
  },
  dateLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.outline,
  },
  achievementCard: {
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
  achievementRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  badge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  compactBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  badgeIcon: {
    fontSize: 24,
  },
  compactBadgeIcon: {
    fontSize: 18,
  },
  achievementDetails: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  achievementTitle: {
    color: colors.text,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  achievementDescription: {
    color: colors.text,
    lineHeight: 18,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  chipContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  levelChip: {
    height: 20,
  },
  categoryChip: {
    height: 20,
  },
  compactChip: {
    height: 18,
  },
  chipText: {
    color: colors.background,
    fontSize: 9,
    fontWeight: 'bold',
  },
  compactChipText: {
    fontSize: 8,
  },
  pointsText: {
    color: colors.secondary,
    fontWeight: '500',
  },
  timeText: {
    color: colors.placeholder,
    marginLeft: 'auto',
  },
});

export default AchievementHistory;