import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Text, SegmentedButtons, Surface, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

// Hooks
import { useAnalytics } from '../hooks/useAnalytics';

// Components
import DateRangeSelector from '../components/analytics/DateRangeSelector';
import HealthAnalyticsTab from '../components/analytics/HealthAnalyticsTab';
import EducationAnalyticsTab from '../components/analytics/EducationAnalyticsTab';
import InsightsTab from '../components/analytics/InsightsTab';
import GoalsTab from '../components/analytics/GoalsTab';

// Utils
import { colors, commonStyles } from '../utils/theme';

const { width: screenWidth } = Dimensions.get('window');

const TABS = [
  { value: 'health', label: 'Health', icon: 'heart' },
  { value: 'education', label: 'Education', icon: 'school' },
  { value: 'insights', label: 'Insights', icon: 'lightbulb' },
  { value: 'goals', label: 'Goals', icon: 'target' },
];

const AnalyticsScreen = () => {
  const [activeTab, setActiveTab] = useState('health');
  const { filters, updateFilters, loading, refreshAllData } = useAnalytics();

  // Auto-fetch data when component mounts
  useEffect(() => {
    refreshAllData();
  }, []);

  const handleDateRangeChange = (newTimeRange) => {
    updateFilters({ timeRange: newTimeRange });
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'health':
        return <HealthAnalyticsTab />;
      case 'education':
        return <EducationAnalyticsTab />;
      case 'insights':
        return <InsightsTab />;
      case 'goals':
        return <GoalsTab />;
      default:
        return <HealthAnalyticsTab />;
    }
  };

  const isLoading = loading.health || loading.education || loading.insights || loading.goals;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <Surface style={styles.header}>
          <Text variant="headlineMedium" style={styles.title}>
            Analytics Dashboard
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            Track your progress and insights
          </Text>
        </Surface>

        {/* Date Range Selector */}
        <DateRangeSelector
          selectedRange={filters.timeRange}
          onRangeChange={handleDateRangeChange}
        />

        {/* Tab Navigation */}
        <Surface style={styles.tabContainer}>
          <SegmentedButtons
            value={activeTab}
            onValueChange={setActiveTab}
            buttons={TABS.map(tab => ({
              value: tab.value,
              label: tab.label,
              icon: tab.icon,
              style: {
                backgroundColor: activeTab === tab.value ? colors.primary : colors.background,
              },
              labelStyle: {
                color: activeTab === tab.value ? colors.background : colors.text,
                fontSize: 12,
              },
            }))}
            style={styles.segmentedButtons}
          />
        </Surface>

        {/* Loading Indicator */}
        {isLoading && (
          <Surface style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text variant="bodyMedium" style={styles.loadingText}>
              Loading analytics data...
            </Text>
          </Surface>
        )}

        {/* Tab Content */}
        <View style={styles.tabContent}>
          {renderTabContent()}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    margin: 16,
    padding: 20,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  title: {
    color: colors.text,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    color: colors.placeholder,
    textAlign: 'center',
  },
  tabContainer: {
    margin: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  segmentedButtons: {
    backgroundColor: colors.background,
  },
  loadingContainer: {
    margin: 16,
    padding: 20,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    ...commonStyles.shadow,
  },
  loadingText: {
    marginTop: 12,
    color: colors.placeholder,
    textAlign: 'center',
  },
  tabContent: {
    flex: 1,
    minHeight: 400, // Ensure minimum height for content
  },
});

export default AnalyticsScreen;