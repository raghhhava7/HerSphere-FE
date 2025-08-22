import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, Card, Checkbox, ProgressBar, ActivityIndicator } from 'react-native-paper';
import { Calendar } from 'react-native-calendars';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { colors, commonStyles } from '../../utils/theme';
import { typingService } from '../../services/healthService';

const TypingPracticeScreen = () => {
  const { user } = useAuth();
  const { showSuccess, showInfo, showError } = useToast();
  
  const [practiceData, setPracticeData] = useState({});
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [streakData, setStreakData] = useState({ currentStreak: 0, longestStreak: 0 });
  
  // Get today's date
  const today = new Date().toISOString().split('T')[0];
  const todayPracticed = practiceData[today] || false;

  useEffect(() => {
    loadTypingData();
  }, []);

  const loadTypingData = async () => {
    try {
      setLoading(true);
      
      // Load typing entries
      const entriesResult = await typingService.getEntries();
      if (entriesResult.success) {
        // Transform backend data to match frontend format
        const transformedData = {};
        entriesResult.data.forEach(entry => {
          transformedData[entry.date] = entry.completed;
        });
        setPracticeData(transformedData);
      } else {
        showError(entriesResult.error);
      }

      // Load streak data from database
      const streakResult = await typingService.getStreak();
      if (streakResult.success) {
        setStreakData(streakResult.data);
      } else {
        console.error('Failed to load streak data:', streakResult.error);
        // Don't show error to user, just use default values
      }
    } catch (error) {
      showError('Failed to load typing practice data');
    } finally {
      setLoading(false);
    }
  };

  const toggleDailyPractice = async (date) => {
    const isPracticed = !practiceData[date];

    try {
      // Save to backend database
      const result = await typingService.updateEntry(date, isPracticed);
      
      if (result.success) {
        // Update local state
        setPracticeData(prev => ({
          ...prev,
          [date]: isPracticed
        }));

        // Reload streak data from database to get updated streak
        const streakResult = await typingService.getStreak();
        if (streakResult.success) {
          setStreakData(streakResult.data);
        }

        if (isPracticed) {
          if (date === today) {
            showSuccess('Great job! Daily typing practice completed! ⌨️🎉');
          } else {
            showSuccess('Typing practice marked for this date! ⌨️');
          }
        } else {
          showInfo('Typing practice unmarked for this date.');
        }
      } else {
        showError(result.error);
      }
    } catch (error) {
      showError('Failed to update typing practice. Please try again.');
    }
  };

  // Calculate streak - proper logic for consecutive days
  const calculateStreak = () => {
    let streak = 0;
    let currentDate = new Date();
    let checkingToday = true;
    
    while (true) {
      const dateStr = currentDate.toISOString().split('T')[0];
      
      if (practiceData[dateStr]) {
        streak++;
        checkingToday = false;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        // If today is not practiced, we can still have a streak from previous days
        if (checkingToday && dateStr === today) {
          checkingToday = false;
          currentDate.setDate(currentDate.getDate() - 1);
          continue;
        }
        // If any other day is missing, streak breaks
        break;
      }
    }
    
    return streak;
  };

  // Calculate monthly progress
  const calculateMonthlyProgress = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const currentDay = now.getDate();
    
    let practicedDays = 0;
    for (let day = 1; day <= currentDay; day++) {
      const dateStr = new Date(year, month, day).toISOString().split('T')[0];
      if (practiceData[dateStr]) {
        practicedDays++;
      }
    }
    
    return {
      practiced: practicedDays,
      total: currentDay,
      percentage: currentDay > 0 ? (practicedDays / currentDay) * 100 : 0
    };
  };

  // Use database-stored streak data instead of calculating locally
  const streak = streakData.currentStreak;
  const monthlyProgress = calculateMonthlyProgress();

  // Prepare calendar marked dates
  const markedDates = {};
  Object.keys(practiceData).forEach(date => {
    if (practiceData[date]) {
      markedDates[date] = {
        selected: true,
        selectedColor: colors.primary,
        selectedTextColor: 'white'
      };
    }
  });

  // Highlight selected date
  if (selectedDate) {
    markedDates[selectedDate] = {
      ...markedDates[selectedDate],
      marked: true,
      dotColor: colors.secondary,
    };
  }

  const typingTips = [
    "Keep your wrists straight and fingers curved",
    "Use all ten fingers - don't rely on just a few",
    "Practice regularly for 15-30 minutes daily",
    "Focus on accuracy first, then speed",
    "Take breaks to avoid strain",
    "Use proper posture while typing"
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Typing Practice Tracker</Text>
        <Text style={styles.subtitle}>
          Track your daily typing practice, {user?.username}! ⌨️
        </Text>

        <Card style={styles.todayCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Today's Practice</Text>
            <View style={styles.todayContainer}>
              <View style={styles.checkboxContainer}>
                <Checkbox
                  status={todayPracticed ? 'checked' : 'unchecked'}
                  onPress={() => toggleDailyPractice(today)}
                  color={colors.primary}
                />
                <Text style={styles.checkboxLabel}>
                  {todayPracticed ? 'Completed today! 🎉' : 'Mark as practiced'}
                </Text>
              </View>
              <Text style={styles.dateText}>{new Date().toLocaleDateString()}</Text>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.statsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Practice Statistics</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{streak}</Text>
                <Text style={styles.statLabel}>Day Streak</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{monthlyProgress.practiced}</Text>
                <Text style={styles.statLabel}>This Month</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{Math.round(monthlyProgress.percentage)}%</Text>
                <Text style={styles.statLabel}>Monthly Rate</Text>
              </View>
            </View>
            
            <View style={styles.progressContainer}>
              <Text style={styles.progressLabel}>Monthly Progress</Text>
              <ProgressBar 
                progress={monthlyProgress.percentage / 100} 
                color={colors.primary}
                style={styles.progressBar}
              />
              <Text style={styles.progressText}>
                {monthlyProgress.practiced} / {monthlyProgress.total} days this month
              </Text>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.calendarCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Practice Calendar</Text>
            <Calendar
              onDayPress={(day) => {
                setSelectedDate(day.dateString);
              }}
              markedDates={markedDates}
              theme={{
                selectedDayBackgroundColor: colors.primary,
                todayTextColor: colors.primary,
                arrowColor: colors.primary,
                monthTextColor: colors.text,
                textDayFontFamily: 'Oswald-Regular',
                textMonthFontFamily: 'Oswald-Medium',
                textDayHeaderFontFamily: 'Oswald-Regular',
              }}
            />
            <Text style={styles.calendarNote}>
              Calendar shows your practice history. Use the checkbox above to mark today's practice.
            </Text>
            
            {selectedDate && selectedDate !== today && (
              <View style={styles.selectedDateContainer}>
                <Text style={styles.selectedDateText}>
                  Selected: {new Date(selectedDate).toLocaleDateString()}
                </Text>
                <View style={styles.selectedDateActions}>
                  <Checkbox
                    status={practiceData[selectedDate] ? 'checked' : 'unchecked'}
                    onPress={() => toggleDailyPractice(selectedDate)}
                    color={colors.primary}
                  />
                  <Text style={styles.selectedDateLabel}>
                    {practiceData[selectedDate] ? 'Practiced' : 'Mark as practiced'}
                  </Text>
                </View>
              </View>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.tipsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>💡 Typing Tips</Text>
            {typingTips.map((tip, index) => (
              <Text key={index} style={styles.tipText}>
                • {tip}
              </Text>
            ))}
          </Card.Content>
        </Card>

        <Card style={styles.resourcesCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>🎯 Practice Resources</Text>
            <Text style={styles.resourceText}>
              Consider using online typing tools like:
            </Text>
            <Text style={styles.resourceList}>
              • TypingClub - Free typing lessons{'\n'}
              • Keybr.com - Adaptive typing tutor{'\n'}
              • 10FastFingers - Speed tests{'\n'}
              • Nitrotype - Typing races{'\n'}
              • TypingTest.com - Various tests
            </Text>
            <Button
              mode="outlined"
              onPress={() => showInfo('Open your preferred typing practice website! 🌐')}
              style={styles.resourceButton}
              icon="web"
            >
              Practice Online
            </Button>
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
  todayCard: {
    marginBottom: 20,
    backgroundColor: colors.primary,
    ...commonStyles.shadow,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 16,
    fontFamily: 'Oswald-Medium',
  },
  todayContainer: {
    alignItems: 'center',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  checkboxLabel: {
    fontSize: 16,
    color: 'white',
    marginLeft: 8,
    fontFamily: 'Oswald-Regular',
  },
  dateText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'Oswald-Regular',
  },
  statsCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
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
  progressContainer: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  progressLabel: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 8,
    fontFamily: 'Oswald-Regular',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  progressText: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
    fontFamily: 'Oswald-Regular',
  },
  calendarCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  calendarNote: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
    marginTop: 12,
    fontStyle: 'italic',
    fontFamily: 'Oswald-Regular',
  },
  tipsCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  tipText: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Regular',
  },
  resourcesCard: {
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  resourceText: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 8,
    fontFamily: 'Oswald-Regular',
  },
  resourceList: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    marginBottom: 16,
    fontFamily: 'Oswald-Regular',
  },
  resourceButton: {
    borderColor: colors.primary,
  },
  selectedDateContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedDateText: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 8,
    fontFamily: 'Oswald-Regular',
  },
  selectedDateActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedDateLabel: {
    fontSize: 14,
    color: colors.text,
    marginLeft: 8,
    fontFamily: 'Oswald-Regular',
  },
});

export default TypingPracticeScreen;