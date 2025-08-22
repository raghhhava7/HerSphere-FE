import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Button, Card, TextInput, ProgressBar, ActivityIndicator, IconButton } from 'react-native-paper';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { useWaterTracking } from '../../context/WaterTrackingContext';
import { colors, commonStyles } from '../../utils/theme';

const WaterTrackingScreen = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const {
    currentIntake,
    dailyGoal,
    loading,
    addWaterIntake,
    progress,
    remainingWater,
    isGoalAchieved,
    refreshData,
    resetWaterIntake,
    lastResetDate
  } = useWaterTracking();
  
  const [waterAmount, setWaterAmount] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshData();
      showSuccess('Water data refreshed! 💧');
    } catch (error) {
      showError('Failed to refresh data');
    } finally {
      setRefreshing(false);
    }
  };

  const handleAddWater = async () => {
    if (!waterAmount || isNaN(waterAmount)) {
      showError('Please enter a valid water amount');
      return;
    }

    try {
      const amount = parseInt(waterAmount);
      const previousIntake = currentIntake;
      
      const result = await addWaterIntake(amount);
      
      if (result.success) {
        showSuccess(`Added ${amount}ml of water! 💧`);
        setWaterAmount('');

        // Check if goal is reached
        if (result.newIntake >= dailyGoal && previousIntake < dailyGoal) {
          setTimeout(() => {
            showSuccess('🎉 Congratulations! Daily water goal achieved!');
          }, 1000);
        }
      } else {
        showError(result.error);
      }
    } catch (error) {
      showError('Failed to add water intake. Please try again.');
    }
  };

  const quickAmounts = [250, 500, 750, 1000];

  const handleQuickAdd = (amount) => {
    setWaterAmount(amount.toString());
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading water tracking data...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      }
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Water Tracking</Text>
            <Text style={styles.subtitle}>
              Stay hydrated, {user?.username}! 💧
            </Text>
          </View>
          <IconButton
            icon="refresh"
            size={24}
            iconColor={colors.primary}
            onPress={handleRefresh}
            disabled={refreshing}
          />
        </View>

        <Card style={styles.progressCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Today's Progress</Text>
            <View style={styles.progressContainer}>
              <Text style={styles.progressText}>
                {currentIntake}ml / {dailyGoal}ml
              </Text>
              <ProgressBar 
                progress={progress} 
                color={colors.primary}
                style={styles.progressBar}
              />
              <Text style={styles.remainingText}>
                {remainingWater > 0 
                  ? `${remainingWater}ml remaining` 
                  : 'Goal achieved! 🎉'
                }
              </Text>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.inputCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Add Water Intake</Text>
            
            <TextInput
              label="Amount (ml)"
              value={waterAmount}
              onChangeText={setWaterAmount}
              keyboardType="numeric"
              style={styles.input}
              mode="outlined"
              right={<TextInput.Affix text="ml" />}
            />

            <Text style={styles.quickAddLabel}>Quick Add:</Text>
            <View style={styles.quickButtonsContainer}>
              {quickAmounts.map((amount) => (
                <Button
                  key={amount}
                  mode="outlined"
                  onPress={() => handleQuickAdd(amount)}
                  style={styles.quickButton}
                  compact
                >
                  {amount}ml
                </Button>
              ))}
            </View>

            <Button
              mode="contained"
              onPress={handleAddWater}
              style={styles.addButton}
              icon="plus"
            >
              Add Water
            </Button>
          </Card.Content>
        </Card>

        <Card style={styles.statsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Water Stats</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {isGoalAchieved ? '1' : '0'}
                </Text>
                <Text style={styles.statLabel}>Today's Goal</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {(currentIntake / 1000).toFixed(1)}L
                </Text>
                <Text style={styles.statLabel}>Today's Total</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {Math.round(progress * 100)}%
                </Text>
                <Text style={styles.statLabel}>Progress</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.debugCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>🔧 Debug Info</Text>
            <Text style={styles.debugText}>
              Last Reset Date: {lastResetDate || 'Not set'}{'\n'}
              Current Date: {new Date().toISOString().split('T')[0]}{'\n'}
              Data persists across navigation and app restarts
            </Text>
            <Button
              mode="outlined"
              onPress={async () => {
                await resetWaterIntake();
                showSuccess('Water intake reset to 0ml');
              }}
              style={styles.debugButton}
              icon="refresh"
            >
              Reset Water Intake (Test)
            </Button>
          </Card.Content>
        </Card>

        <Card style={styles.tipsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>💡 Hydration Tips</Text>
            <Text style={styles.tipText}>
              • Start your day with a glass of water{'\n'}
              • Keep a water bottle nearby{'\n'}
              • Set reminders throughout the day{'\n'}
              • Eat water-rich foods like fruits{'\n'}
              • Monitor your urine color{'\n'}
              • Water intake resets automatically every 24 hours{'\n'}
              • Your progress is saved even when you leave this screen
            </Text>
          </Card.Content>
        </Card>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
    fontFamily: 'Oswald-Bold',
  },
  subtitle: {
    fontSize: 16,
    color: colors.placeholder,
    marginBottom: 24,
    fontFamily: 'Oswald-Regular',
  },
  progressCard: {
    marginBottom: 20,
    backgroundColor: colors.primary,
    ...commonStyles.shadow,
  },
  inputCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  statsCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  debugCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  debugText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    fontFamily: 'Oswald-Regular',
    marginBottom: 12,
  },
  debugButton: {
    marginTop: 8,
  },
  tipsCard: {
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 16,
    fontFamily: 'Oswald-Medium',
  },
  progressContainer: {
    alignItems: 'center',
  },
  progressText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 12,
    fontFamily: 'Oswald-Bold',
  },
  progressBar: {
    width: '100%',
    height: 12,
    borderRadius: 6,
    marginBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  remainingText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'Oswald-Regular',
  },
  input: {
    marginBottom: 16,
  },
  quickAddLabel: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 8,
    fontFamily: 'Oswald-Regular',
  },
  quickButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  quickButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  addButton: {
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    fontFamily: 'Oswald-Bold',
  },
  statLabel: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
    fontFamily: 'Oswald-Regular',
  },
  tipText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    fontFamily: 'Oswald-Regular',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.text,
    fontFamily: 'Oswald-Regular',
  },
});

export default WaterTrackingScreen;