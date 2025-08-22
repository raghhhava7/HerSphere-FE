import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { 
  Text, 
  Surface, 
  Card, 
  SegmentedButtons,
  Chip
} from 'react-native-paper';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { colors, commonStyles } from '../../utils/theme';

const { width: screenWidth } = Dimensions.get('window');
const chartWidth = screenWidth - 64; // Account for padding

const GoalCompletionRateChart = ({ 
  completionStats = {},
  goals = [],
  timeRange = 'all',
  onTimeRangeChange,
  style = {}
}) => {
  const [chartType, setChartType] = useState('overview');
  const [processedData, setProcessedData] = useState({});

  useEffect(() => {
    processCompletionData();
  }, [completionStats, goals, timeRange]);

  const processCompletionData = () => {
    // Process overall completion rates
    const overall = completionStats.overall || {
      totalGoals: 0,
      completedGoals: 0,
      completionRate: 0
    };

    // Process completion by type
    const byType = completionStats.byType || {
      health: { total: 0, completed: 0, completionRate: 0 },
      education: { total: 0, completed: 0, completionRate: 0 }
    };

    // Process recent achievements
    const recentAchievements = completionStats.recentAchievements || [];

    // Calculate monthly completion trends (mock data for demonstration)
    const monthlyTrends = generateMonthlyTrends(recentAchievements);

    // Calculate completion rate by goal difficulty
    const byDifficulty = calculateCompletionByDifficulty(goals);

    setProcessedData({
      overall,
      byType,
      recentAchievements,
      monthlyTrends,
      byDifficulty,
      averageTimeToCompletion: completionStats.averageTimeToCompletion || 0
    });
  };

  const generateMonthlyTrends = (achievements) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const data = months.map((month, index) => {
      // Mock data - in real implementation, calculate from actual achievements
      const baseRate = 60 + Math.random() * 30;
      return Math.round(baseRate);
    });

    return {
      labels: months,
      datasets: [{
        data,
        color: (opacity = 1) => `rgba(138, 158, 255, ${opacity})`,
        strokeWidth: 3
      }]
    };
  };

  const calculateCompletionByDifficulty = (goals) => {
    const difficulties = { easy: 0, medium: 0, hard: 0 };
    const completed = { easy: 0, medium: 0, hard: 0 };

    goals.forEach(goal => {
      // Determine difficulty based on target and type
      const difficulty = getDifficulty(goal);
      difficulties[difficulty]++;
      
      if (goal.status === 'completed') {
        completed[difficulty]++;
      }
    });

    return {
      easy: difficulties.easy > 0 ? Math.round((completed.easy / difficulties.easy) * 100) : 0,
      medium: difficulties.medium > 0 ? Math.round((completed.medium / difficulties.medium) * 100) : 0,
      hard: difficulties.hard > 0 ? Math.round((completed.hard / difficulties.hard) * 100) : 0
    };
  };

  const getDifficulty = (goal) => {
    // Simple difficulty calculation based on target values
    const target = parseFloat(goal.target);
    
    switch (goal.metric) {
      case 'water_intake':
        return target >= 3000 ? 'hard' : target >= 2000 ? 'medium' : 'easy';
      case 'study_hours':
        return target >= 8 ? 'hard' : target >= 5 ? 'medium' : 'easy';
      case 'exercise_steps':
        return target >= 15000 ? 'hard' : target >= 10000 ? 'medium' : 'easy';
      default:
        return 'medium';
    }
  };

  const renderOverviewChart = () => {
    const pieData = [
      {
        name: 'Completed',
        population: processedData.overall.completedGoals,
        color: colors.success,
        legendFontColor: colors.text,
        legendFontSize: 14,
      },
      {
        name: 'In Progress',
        population: processedData.overall.totalGoals - processedData.overall.completedGoals,
        color: colors.secondary,
        legendFontColor: colors.text,
        legendFontSize: 14,
      }
    ];

    if (processedData.overall.totalGoals === 0) {
      return (
        <View style={styles.emptyChart}>
          <Text variant="bodyMedium" style={styles.emptyText}>
            No goals data available
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.chartContainer}>
        <PieChart
          data={pieData}
          width={chartWidth}
          height={220}
          chartConfig={chartConfig}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="15"
          center={[10, 0]}
        />
        
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text variant="headlineMedium" style={[styles.statValue, { color: colors.primary }]}>
              {processedData.overall.completionRate}%
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Overall Rate
            </Text>
          </View>
          
          <View style={styles.statCard}>
            <Text variant="headlineMedium" style={[styles.statValue, { color: colors.success }]}>
              {processedData.overall.completedGoals}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Completed
            </Text>
          </View>
          
          <View style={styles.statCard}>
            <Text variant="headlineMedium" style={[styles.statValue, { color: colors.secondary }]}>
              {processedData.averageTimeToCompletion}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Avg Days
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderTrendsChart = () => {
    if (!processedData.monthlyTrends?.datasets?.[0]?.data) {
      return (
        <View style={styles.emptyChart}>
          <Text variant="bodyMedium" style={styles.emptyText}>
            No trend data available
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.chartContainer}>
        <LineChart
          data={processedData.monthlyTrends}
          width={chartWidth}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
        />
        
        <Text variant="bodyMedium" style={styles.chartDescription}>
          Monthly goal completion rate trends over the last 6 months
        </Text>
      </View>
    );
  };

  const renderTypeComparisonChart = () => {
    const typeData = {
      labels: ['Health', 'Education'],
      datasets: [{
        data: [
          processedData.byType.health.completionRate,
          processedData.byType.education.completionRate
        ],
        colors: [
          (opacity = 1) => colors.success,
          (opacity = 1) => colors.primary
        ]
      }]
    };

    return (
      <View style={styles.chartContainer}>
        <BarChart
          data={typeData}
          width={chartWidth}
          height={220}
          chartConfig={chartConfig}
          style={styles.chart}
          showValuesOnTopOfBars
        />
        
        <View style={styles.typeStats}>
          <View style={styles.typeStatItem}>
            <Chip 
              icon="heart" 
              style={[styles.typeChip, { backgroundColor: colors.success }]}
              textStyle={styles.typeChipText}
            >
              Health: {processedData.byType.health.completionRate}%
            </Chip>
            <Text variant="bodySmall" style={styles.typeStatText}>
              {processedData.byType.health.completed}/{processedData.byType.health.total} goals
            </Text>
          </View>
          
          <View style={styles.typeStatItem}>
            <Chip 
              icon="school" 
              style={[styles.typeChip, { backgroundColor: colors.primary }]}
              textStyle={styles.typeChipText}
            >
              Education: {processedData.byType.education.completionRate}%
            </Chip>
            <Text variant="bodySmall" style={styles.typeStatText}>
              {processedData.byType.education.completed}/{processedData.byType.education.total} goals
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderDifficultyChart = () => {
    const difficultyData = {
      labels: ['Easy', 'Medium', 'Hard'],
      datasets: [{
        data: [
          processedData.byDifficulty.easy,
          processedData.byDifficulty.medium,
          processedData.byDifficulty.hard
        ],
        colors: [
          (opacity = 1) => colors.success,
          (opacity = 1) => colors.warning,
          (opacity = 1) => colors.error
        ]
      }]
    };

    return (
      <View style={styles.chartContainer}>
        <BarChart
          data={difficultyData}
          width={chartWidth}
          height={220}
          chartConfig={chartConfig}
          style={styles.chart}
          showValuesOnTopOfBars
        />
        
        <Text variant="bodyMedium" style={styles.chartDescription}>
          Completion rates by goal difficulty level
        </Text>
      </View>
    );
  };

  const chartConfig = {
    backgroundColor: colors.background,
    backgroundGradientFrom: colors.background,
    backgroundGradientTo: colors.background,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(138, 158, 255, ${opacity})`,
    labelColor: (opacity = 1) => colors.text,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: "6",
      strokeWidth: "2",
      stroke: colors.primary
    },
    propsForLabels: {
      fontSize: 12,
    }
  };

  const renderChart = () => {
    switch (chartType) {
      case 'trends':
        return renderTrendsChart();
      case 'types':
        return renderTypeComparisonChart();
      case 'difficulty':
        return renderDifficultyChart();
      case 'overview':
      default:
        return renderOverviewChart();
    }
  };

  return (
    <Surface style={[styles.container, style]}>
      <View style={styles.header}>
        <Text variant="titleLarge" style={styles.title}>
          Goal Completion Analytics
        </Text>
      </View>

      <SegmentedButtons
        value={chartType}
        onValueChange={setChartType}
        buttons={[
          { value: 'overview', label: 'Overview', icon: 'chart-pie' },
          { value: 'trends', label: 'Trends', icon: 'chart-line' },
          { value: 'types', label: 'Types', icon: 'chart-bar' },
          { value: 'difficulty', label: 'Difficulty', icon: 'target' },
        ]}
        style={styles.segmentedButtons}
      />

      {renderChart()}

      {/* Recent Achievements */}
      {processedData.recentAchievements?.length > 0 && (
        <View style={styles.achievementsSection}>
          <Text variant="titleMedium" style={styles.achievementsTitle}>
            Recent Achievements
          </Text>
          <View style={styles.achievementsList}>
            {processedData.recentAchievements.slice(0, 3).map((achievement, index) => (
              <Card key={index} style={styles.achievementCard}>
                <Card.Content style={styles.achievementContent}>
                  <Text variant="bodyMedium" style={styles.achievementText}>
                    🏆 {achievement.metric} goal achieved
                  </Text>
                  <Text variant="bodySmall" style={styles.achievementDate}>
                    {new Date(achievement.achieved_at).toLocaleDateString()}
                  </Text>
                </Card.Content>
              </Card>
            ))}
          </View>
        </View>
      )}
    </Surface>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    color: colors.text,
    fontWeight: 'bold',
  },
  segmentedButtons: {
    marginBottom: 16,
    backgroundColor: colors.background,
  },
  chartContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  chart: {
    borderRadius: 16,
  },
  emptyChart: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 16,
  },
  emptyText: {
    color: colors.placeholder,
    textAlign: 'center',
  },
  chartDescription: {
    color: colors.placeholder,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  statCard: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    color: colors.placeholder,
    textAlign: 'center',
  },
  typeStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    gap: 16,
  },
  typeStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  typeChip: {
    marginBottom: 8,
  },
  typeChipText: {
    color: colors.background,
    fontWeight: 'bold',
  },
  typeStatText: {
    color: colors.placeholder,
    textAlign: 'center',
  },
  achievementsSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  achievementsTitle: {
    color: colors.text,
    fontWeight: '600',
    marginBottom: 12,
  },
  achievementsList: {
    gap: 8,
  },
  achievementCard: {
    backgroundColor: colors.background,
  },
  achievementContent: {
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  achievementText: {
    color: colors.text,
    flex: 1,
  },
  achievementDate: {
    color: colors.placeholder,
  },
});

export default GoalCompletionRateChart;