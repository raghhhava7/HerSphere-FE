import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, Card, Checkbox, ProgressBar, TextInput, ActivityIndicator } from 'react-native-paper';
import { Calendar } from 'react-native-calendars';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { colors, commonStyles } from '../../utils/theme';
import { kriyaService } from '../../services/healthService';

const KriyaTrackerScreen = () => {
  const { user } = useAuth();
  const { showSuccess, showInfo, showError } = useToast();
  
  const [kriyaData, setKriyaData] = useState({});
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [todayNotes, setTodayNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [streakData, setStreakData] = useState({ currentStreak: 0, longestStreak: 0 });
  
  // Get today's date
  const today = new Date().toISOString().split('T')[0];
  const todayCompleted = kriyaData[today]?.completed || false;

  useEffect(() => {
    loadKriyaData();
  }, []);

  const loadKriyaData = async () => {
    try {
      setLoading(true);
      
      // Load kriya entries
      const entriesResult = await kriyaService.getEntries();
      if (entriesResult.success) {
        // Transform backend data to match frontend format
        const transformedData = {};
        entriesResult.data.forEach(entry => {
          transformedData[entry.date] = {
            completed: true, // Backend entries are considered completed
            notes: entry.notes || '',
          };
        });
        setKriyaData(transformedData);
        
        // Set today's notes if available
        if (transformedData[today]?.notes) {
          setTodayNotes(transformedData[today].notes);
        }
      } else {
        showError(entriesResult.error);
      }

      // Load streak data from database
      const streakResult = await kriyaService.getStreak();
      if (streakResult.success) {
        setStreakData(streakResult.data);
      } else {
        console.error('Failed to load streak data:', streakResult.error);
        // Don't show error to user, just use default values
      }
    } catch (error) {
      showError('Failed to load kriya data');
    } finally {
      setLoading(false);
    }
  };

  const toggleDailyKriya = async (date) => {
    const isCompleted = !kriyaData[date]?.completed;
    const notes = date === today ? todayNotes : kriyaData[date]?.notes || '';

    try {
      if (isCompleted) {
        // Save to backend database
        const result = await kriyaService.updateEntry(date, notes, true);
        
        if (result.success) {
          // Update local state
          setKriyaData(prev => ({
            ...prev,
            [date]: {
              ...prev[date],
              completed: true,
              notes: notes
            }
          }));

          // Reload streak data from database to get updated streak
          const streakResult = await kriyaService.getStreak();
          if (streakResult.success) {
            setStreakData(streakResult.data);
          }

          if (date === today) {
            showSuccess('Excellent! Daily Kriya practice completed! 🧘‍♀️✨');
          } else {
            showSuccess('Kriya practice marked for this date! 🧘‍♀️');
          }
        } else {
          showError(result.error);
        }
      } else {
        // For unmarking, send completed: false to backend
        const result = await kriyaService.updateEntry(date, notes, false);
        
        if (result.success) {
          // Update local state
          setKriyaData(prev => ({
            ...prev,
            [date]: {
              ...prev[date],
              completed: false
            }
          }));

          // Reload streak data from database to get updated streak
          const streakResult = await kriyaService.getStreak();
          if (streakResult.success) {
            setStreakData(streakResult.data);
          }

          showInfo('Kriya practice unmarked for this date.');
        } else {
          showError(result.error);
        }
      }
    } catch (error) {
      showError('Failed to update kriya practice. Please try again.');
    }
  };

  const saveNotes = async () => {
    try {
      // Save to backend database
      const result = await kriyaService.updateEntry(today, todayNotes, true);
      
      if (result.success) {
        // Update local state
        setKriyaData(prev => ({
          ...prev,
          [today]: {
            ...prev[today],
            notes: todayNotes,
            completed: true // Mark as completed when notes are saved
          }
        }));

        // Reload streak data from database to get updated streak
        const streakResult = await kriyaService.getStreak();
        if (streakResult.success) {
          setStreakData(streakResult.data);
        }

        showSuccess('Notes saved successfully! 📝');
      } else {
        showError(result.error);
      }
    } catch (error) {
      showError('Failed to save notes. Please try again.');
    }
  };

  // Calculate streak - proper logic for consecutive days
  const calculateStreak = () => {
    let streak = 0;
    let currentDate = new Date();
    let checkingToday = true;
    
    while (true) {
      const dateStr = currentDate.toISOString().split('T')[0];
      
      if (kriyaData[dateStr]?.completed) {
        streak++;
        checkingToday = false;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        // If today is not completed, we can still have a streak from previous days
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
    
    let completedDays = 0;
    for (let day = 1; day <= currentDay; day++) {
      const dateStr = new Date(year, month, day).toISOString().split('T')[0];
      if (kriyaData[dateStr]?.completed) {
        completedDays++;
      }
    }
    
    return {
      completed: completedDays,
      total: currentDay,
      percentage: currentDay > 0 ? (completedDays / currentDay) * 100 : 0
    };
  };

  // Use database-stored streak data instead of calculating locally
  const streak = streakData.currentStreak;
  const monthlyProgress = calculateMonthlyProgress();

  // Prepare calendar marked dates
  const markedDates = {};
  Object.keys(kriyaData).forEach(date => {
    if (kriyaData[date]?.completed) {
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

  const kriyaTechniques = [
    "Pranayama (Breathing exercises)",
    "Meditation and mindfulness",
    "Asanas (Yoga postures)",
    "Mantra chanting",
    "Mudras (Hand gestures)",
    "Bandhas (Energy locks)"
  ];

  const benefits = [
    "Reduces stress and anxiety",
    "Improves focus and concentration",
    "Enhances emotional well-being",
    "Increases energy levels",
    "Promotes better sleep",
    "Strengthens mind-body connection"
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Kriya Tracker</Text>
        <Text style={styles.subtitle}>
          Track your daily Kriya practice, {user?.username}! 🧘‍♀️
        </Text>

        <Card style={styles.todayCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Today's Kriya Practice</Text>
            <View style={styles.todayContainer}>
              <View style={styles.checkboxContainer}>
                <Checkbox
                  status={todayCompleted ? 'checked' : 'unchecked'}
                  onPress={() => toggleDailyKriya(today)}
                  color={colors.primary}
                />
                <Text style={styles.checkboxLabel}>
                  {todayCompleted ? 'Completed today! 🧘‍♀️✨' : 'Mark as completed'}
                </Text>
              </View>
              <Text style={styles.dateText}>{new Date().toLocaleDateString()}</Text>
            </View>
            
            <View style={styles.notesContainer}>
              <TextInput
                label="Today's Practice Notes"
                value={todayNotes}
                onChangeText={setTodayNotes}
                multiline
                numberOfLines={3}
                style={styles.notesInput}
                mode="outlined"
                placeholder="How was your practice today? Any insights or experiences..."
                theme={{ colors: { primary: 'white', text: 'white' } }}
              />
              <Button
                mode="outlined"
                onPress={saveNotes}
                style={styles.saveNotesButton}
                textColor="white"
              >
                Save Notes
              </Button>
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
                <Text style={styles.statValue}>{monthlyProgress.completed}</Text>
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
                {monthlyProgress.completed} / {monthlyProgress.total} days this month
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
                    status={kriyaData[selectedDate]?.completed ? 'checked' : 'unchecked'}
                    onPress={() => toggleDailyKriya(selectedDate)}
                    color={colors.primary}
                  />
                  <Text style={styles.selectedDateLabel}>
                    {kriyaData[selectedDate]?.completed ? 'Practiced' : 'Mark as practiced'}
                  </Text>
                </View>
              </View>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.techniquesCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>🧘‍♀️ Kriya Techniques</Text>
            {kriyaTechniques.map((technique, index) => (
              <Text key={index} style={styles.techniqueText}>
                • {technique}
              </Text>
            ))}
          </Card.Content>
        </Card>

        <Card style={styles.benefitsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>✨ Benefits of Regular Practice</Text>
            {benefits.map((benefit, index) => (
              <Text key={index} style={styles.benefitText}>
                • {benefit}
              </Text>
            ))}
          </Card.Content>
        </Card>

        <Card style={styles.guidanceCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>🙏 Practice Guidance</Text>
            <Text style={styles.guidanceText}>
              "Kriya Yoga is a simple, psychophysiological method by which human blood is decarbonized and recharged with oxygen. The atoms of this extra oxygen are transmuted into life current to rejuvenate the brain and spinal centers."
            </Text>
            <Text style={styles.guidanceAuthor}>- Paramahansa Yogananda</Text>
            
            <View style={styles.tipsContainer}>
              <Text style={styles.tipsTitle}>Daily Practice Tips:</Text>
              <Text style={styles.tipText}>
                • Practice at the same time each day{'\n'}
                • Find a quiet, comfortable space{'\n'}
                • Start with 15-20 minutes daily{'\n'}
                • Focus on breath and awareness{'\n'}
                • Be patient and consistent{'\n'}
                • Keep a practice journal
              </Text>
            </View>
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
    marginBottom: 16,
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
  notesContainer: {
    marginTop: 16,
  },
  notesInput: {
    marginBottom: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  saveNotesButton: {
    borderColor: 'white',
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
  techniquesCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  techniqueText: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Regular',
  },
  benefitsCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  benefitText: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Regular',
  },
  guidanceCard: {
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  guidanceText: {
    fontSize: 14,
    color: colors.text,
    fontStyle: 'italic',
    lineHeight: 20,
    marginBottom: 8,
    fontFamily: 'Oswald-Regular',
  },
  guidanceAuthor: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'right',
    marginBottom: 16,
    fontFamily: 'Oswald-Regular',
  },
  tipsContainer: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 8,
    fontFamily: 'Oswald-Medium',
  },
  tipText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    fontFamily: 'Oswald-Regular',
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

export default KriyaTrackerScreen;