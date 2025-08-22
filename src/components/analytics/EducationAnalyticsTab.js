import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Surface, Card } from 'react-native-paper';
import { useEducationAnalytics } from '../../hooks/useAnalytics';
import { 
  SubjectProgressChart, 
  StudyHoursDistributionChart, 
  TaskCompletionTimelineChart,
  StudyPatternHeatmapChart,
  ProductivityTimeChart,
  StudyTrendChart,
  SubjectPerformanceComparisonChart,
  ComparisonChart, 
  DistributionChart 
} from '../charts';
import { colors, commonStyles } from '../../utils/theme';

const EducationAnalyticsTab = () => {
  const { data, loading, error, refetch } = useEducationAnalytics();

  // Calculate real-time metrics from actual data
  const calculateMetrics = () => {
    if (!data) {
      return {
        avgStudyHours: 0,
        completionRate: 0,
        tasksCompleted: 0,
        activeSubjects: 0,
        studyLogs: []
      };
    }

    const studyLogs = data.studyLogs || [];
    const totalStudyHours = studyLogs.reduce((sum, log) => sum + parseFloat(log.study_hours || 0), 0);
    const avgStudyHours = studyLogs.length > 0 ? (totalStudyHours / studyLogs.length).toFixed(1) : 0;
    
    // Calculate completion rate from available data
    const totalTasks = data.totalTasks || 0;
    const completedTasks = data.completedTasks || 0;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    // Count active subjects (subjects with recent activity)
    const activeSubjects = data.subjects ? data.subjects.length : 0;

    return {
      avgStudyHours,
      completionRate,
      tasksCompleted: completedTasks,
      activeSubjects,
      studyLogs
    };
  };

  const metrics = calculateMetrics();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text variant="bodyMedium" style={styles.loadingText}>
          Loading education analytics...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <Surface style={styles.errorContainer}>
        <Text variant="bodyMedium" style={styles.errorText}>
          {error}
        </Text>
      </Surface>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Education Metrics Overview */}
      <Surface style={styles.overviewContainer}>
        <Text variant="titleLarge" style={styles.sectionTitle}>
          📚 Education Overview
        </Text>
        <Text variant="bodyMedium" style={styles.sectionSubtitle}>
          Your learning progress at a glance
        </Text>
        
        <View style={styles.metricsGrid}>
          <Card style={styles.metricCard}>
            <Card.Content style={styles.metricContent}>
              <View style={styles.metricHeader}>
                <Text style={styles.metricIcon}>⏱️</Text>
                <Text variant="bodySmall" style={styles.metricLabel}>
                  Daily Study Average
                </Text>
              </View>
              <Text variant="headlineMedium" style={[styles.metricValue, { color: colors.primary }]}>
                {metrics.avgStudyHours}h
              </Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.metricCard}>
            <Card.Content style={styles.metricContent}>
              <View style={styles.metricHeader}>
                <Text style={styles.metricIcon}>📊</Text>
                <Text variant="bodySmall" style={styles.metricLabel}>
                  Overall Progress
                </Text>
              </View>
              <Text variant="headlineMedium" style={[styles.metricValue, { color: colors.secondary }]}>
                {metrics.completionRate}%
              </Text>
            </Card.Content>
          </Card>
        </View>
        
        <View style={styles.metricsGrid}>
          <Card style={styles.metricCard}>
            <Card.Content style={styles.metricContent}>
              <View style={styles.metricHeader}>
                <Text style={styles.metricIcon}>✅</Text>
                <Text variant="bodySmall" style={styles.metricLabel}>
                  Tasks Completed
                </Text>
              </View>
              <Text variant="headlineMedium" style={[styles.metricValue, { color: colors.success }]}>
                {metrics.tasksCompleted}
              </Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.metricCard}>
            <Card.Content style={styles.metricContent}>
              <View style={styles.metricHeader}>
                <Text style={styles.metricIcon}>📖</Text>
                <Text variant="bodySmall" style={styles.metricLabel}>
                  Active Subjects
                </Text>
              </View>
              <Text variant="headlineMedium" style={[styles.metricValue, { color: colors.accent }]}>
                {metrics.activeSubjects}
              </Text>
            </Card.Content>
          </Card>
        </View>
      </Surface>

      {/* Real-time Study Logs */}
      {metrics.studyLogs.length > 0 && (
        <Surface style={styles.studyLogsContainer}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            📝 Recent Study Sessions
          </Text>
          {metrics.studyLogs.slice(0, 5).map((log, index) => (
            <View key={index} style={styles.studyLogItem}>
              <View style={styles.studyLogHeader}>
                <Text variant="bodyMedium" style={styles.studyLogDate}>
                  {new Date(log.date).toLocaleDateString()}
                </Text>
                <Text variant="bodySmall" style={styles.studyLogHours}>
                  {log.study_hours}h study • {log.sleep_hours}h sleep
                </Text>
              </View>
              {log.study_notes && (
                <Text variant="bodySmall" style={styles.studyLogNotes}>
                  📚 {log.study_notes}
                </Text>
              )}
              {log.sleep_notes && (
                <Text variant="bodySmall" style={styles.studyLogNotes}>
                  😴 {log.sleep_notes}
                </Text>
              )}
            </View>
          ))}
        </Surface>
      )}

      {/* Real-time Education Insights */}
      <Surface style={styles.insightsContainer}>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          💡 Study Insights
        </Text>
        
        {metrics.studyLogs.length > 0 ? (
          <>
            <View style={styles.insightItem}>
              <Text variant="bodyMedium" style={styles.insightText}>
                📊 You've logged {metrics.studyLogs.length} study sessions
              </Text>
            </View>
            
            <View style={styles.insightItem}>
              <Text variant="bodyMedium" style={styles.insightText}>
                ⏰ Average study time: {metrics.avgStudyHours} hours per session
              </Text>
            </View>
            
            {metrics.completionRate > 0 && (
              <View style={styles.insightItem}>
                <Text variant="bodyMedium" style={styles.insightText}>
                  🎯 Task completion rate: {metrics.completionRate}%
                </Text>
              </View>
            )}
            
            {metrics.tasksCompleted > 0 && (
              <View style={styles.insightItem}>
                <Text variant="bodyMedium" style={styles.insightText}>
                  ✅ Total tasks completed: {metrics.tasksCompleted}
                </Text>
              </View>
            )}
          </>
        ) : (
          <View style={styles.insightItem}>
            <Text variant="bodyMedium" style={styles.insightText}>
              📝 Start logging your study sessions to see personalized insights!
            </Text>
          </View>
        )}
      </Surface>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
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
  },
  errorText: {
    color: colors.error,
    textAlign: 'center',
  },
  overviewContainer: {
    margin: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  sectionTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  sectionSubtitle: {
    color: colors.placeholder,
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 14,
  },
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 4,
    marginBottom: 16,
  },
  metricCard: {
    flex: 1,
    backgroundColor: colors.background,
    elevation: 2,
    borderRadius: 12,
    marginHorizontal: 4,
  },
  metricContent: {
    paddingVertical: 16,
    paddingHorizontal: 8,
    minHeight: 80,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  metricIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  metricLabel: {
    color: colors.placeholder,
    fontSize: 12,
    flex: 1,
    textAlign: 'left',
  },
  metricValue: {
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 20,
  },
  studyLogsContainer: {
    margin: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  studyLogItem: {
    backgroundColor: colors.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  studyLogHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  studyLogDate: {
    color: colors.text,
    fontWeight: '600',
  },
  studyLogHours: {
    color: colors.placeholder,
    fontSize: 12,
  },
  studyLogNotes: {
    color: colors.text,
    fontSize: 12,
    marginTop: 4,
    fontStyle: 'italic',
  },
  insightsContainer: {
    margin: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  insightItem: {
    backgroundColor: colors.paleBlue,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  insightText: {
    color: colors.text,
    lineHeight: 20,
  },
});

export default EducationAnalyticsTab;