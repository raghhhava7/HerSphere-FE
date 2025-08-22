import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Surface, SegmentedButtons } from 'react-native-paper';
import { colors, commonStyles } from '../../utils/theme';
import MilestoneProgress from './MilestoneProgress';
import AchievementHistory from './AchievementHistory';
import AchievementDisplay from './AchievementDisplay';

const MilestoneAchievementPanel = ({ 
  milestones = [], 
  achievements = [],
  newAchievement = null,
  onDismissAchievement = () => {},
  onMilestonePress = () => {},
  onAchievementPress = () => {},
  compact = false,
  showTabs = true 
}) => {
  const [activeTab, setActiveTab] = useState('milestones');

  const tabOptions = [
    { value: 'milestones', label: 'Milestones' },
    { value: 'achievements', label: 'Achievements' }
  ];

  return (
    <View style={[styles.container, compact && styles.compactContainer]}>
      {/* Tab Navigation */}
      {showTabs && !compact && (
        <Surface style={styles.tabContainer}>
          <SegmentedButtons
            value={activeTab}
            onValueChange={setActiveTab}
            buttons={tabOptions}
            style={styles.segmentedButtons}
          />
        </Surface>
      )}

      {/* Content */}
      <View style={styles.contentContainer}>
        {(activeTab === 'milestones' || !showTabs) && (
          <MilestoneProgress
            milestones={milestones}
            compact={compact}
            showProgress={true}
            onMilestonePress={onMilestonePress}
          />
        )}

        {(activeTab === 'achievements' || !showTabs) && showTabs && (
          <AchievementHistory
            achievements={achievements}
            compact={compact}
            showFilters={!compact}
            onAchievementPress={onAchievementPress}
          />
        )}
      </View>

      {/* Achievement Celebration Modal */}
      <AchievementDisplay
        achievement={newAchievement}
        visible={!!newAchievement}
        onDismiss={onDismissAchievement}
        showAnimation={true}
      />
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
  tabContainer: {
    margin: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  segmentedButtons: {
    backgroundColor: colors.surfaceVariant,
  },
  contentContainer: {
    flex: 1,
  },
});

export default MilestoneAchievementPanel;