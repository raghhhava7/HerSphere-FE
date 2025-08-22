import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Button, Card, TextInput, SegmentedButtons, IconButton } from 'react-native-paper';
import { Calendar } from 'react-native-calendars';
import axios from 'axios';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { colors, commonStyles } from '../../utils/theme';
import { API } from '../../utils/constants';

const StudySleepLogsScreen = () => {
  const { user, token } = useAuth();
  const { showSuccess, showError } = useToast();
  
  const [activeTab, setActiveTab] = useState('today');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [logs, setLogs] = useState({});
  const [loading, setLoading] = useState(true);
  
  // Today's data
  const today = new Date().toISOString().split('T')[0];
  const todayLog = logs[today] || { studyHours: 0, sleepHours: 8, studyNotes: '', sleepNotes: '' };
  
  const [studyHours, setStudyHours] = useState(todayLog.studyHours);
  const [sleepHours, setSleepHours] = useState(todayLog.sleepHours);
  const [studyNotes, setStudyNotes] = useState(todayLog.studyNotes);
  const [sleepNotes, setSleepNotes] = useState(todayLog.sleepNotes);

  // Load logs from database when component mounts
  useEffect(() => {
    loadLogs();
  }, []);

  // Update form when logs change
  useEffect(() => {
    const currentLog = logs[today] || { studyHours: 0, sleepHours: 8, studyNotes: '', sleepNotes: '' };
    setStudyHours(currentLog.studyHours);
    setSleepHours(currentLog.sleepHours);
    setStudyNotes(currentLog.studyNotes);
    setSleepNotes(currentLog.sleepNotes);
  }, [logs, today]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      console.log('Loading study/sleep logs from:', `${API.BASE_URL}/education/study-sleep-logs`);
      
      const response = await axios.get(
        `${API.BASE_URL}/education/study-sleep-logs`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      console.log('Study/sleep logs response:', response.data);
      
      // Convert array to object with date as key and map database fields
      const logsMap = {};
      (response.data.logs || []).forEach(log => {
        console.log('Processing log:', log);
        logsMap[log.date] = {
          id: log.id,
          date: log.date,
          studyHours: parseFloat(log.study_hours) || 0,
          sleepHours: parseFloat(log.sleep_hours) || 8,
          studyNotes: log.study_notes || '',
          sleepNotes: log.sleep_notes || ''
        };
      });
      
      console.log('Processed logs map:', logsMap);
      setLogs(logsMap);
      
      if (Object.keys(logsMap).length > 0) {
        showSuccess(`Loaded ${Object.keys(logsMap).length} study/sleep logs`);
      }
    } catch (error) {
      console.error('Error loading study/sleep logs:', error);
      showError('Failed to load logs');
      setLogs({});
    } finally {
      setLoading(false);
    }
  };

  const handleSaveLog = async () => {
    const dateToSave = activeTab === 'today' ? today : selectedDate;
    
    try {
      const logData = {
        date: dateToSave,
        studyHours: studyHours,
        sleepHours: sleepHours,
        studyNotes: studyNotes.trim(),
        sleepNotes: sleepNotes.trim(),
      };

      // Check if log exists for this date
      const existingLog = logs[dateToSave];
      
      if (existingLog) {
        // Update existing log
        await axios.put(
          `${API.BASE_URL}/education/study-sleep-log/${existingLog.id}`,
          logData,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
      } else {
        // Create new log
        const response = await axios.post(
          `${API.BASE_URL}/education/study-sleep-log`,
          logData,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        logData.id = response.data.log.id;
      }

      // Update state
      setLogs(prev => ({
        ...prev,
        [dateToSave]: logData
      }));
      
      showSuccess(`Log saved for ${new Date(dateToSave).toLocaleDateString()}! 📊`);
    } catch (error) {
      console.error('Error saving study/sleep log:', error);
      showError('Failed to save log');
    }
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    const dateLog = logs[date] || { studyHours: 0, sleepHours: 8, studyNotes: '', sleepNotes: '' };
    setStudyHours(dateLog.studyHours);
    setSleepHours(dateLog.sleepHours);
    setStudyNotes(dateLog.studyNotes);
    setSleepNotes(dateLog.sleepNotes);
  };

  const getStudyColor = (hours) => {
    if (hours >= 8) return '#4CAF50'; // Green - Excellent
    if (hours >= 6) return '#8BC34A'; // Light Green - Good
    if (hours >= 4) return '#FFC107'; // Yellow - Average
    if (hours >= 2) return '#FF9800'; // Orange - Below Average
    return '#F44336'; // Red - Poor
  };

  const getSleepColor = (hours) => {
    if (hours >= 7 && hours <= 9) return '#4CAF50'; // Green - Optimal
    if (hours >= 6 && hours <= 10) return '#8BC34A'; // Light Green - Good
    if (hours >= 5 || hours <= 11) return '#FFC107'; // Yellow - Acceptable
    return '#F44336'; // Red - Poor
  };

  const getStudyStatus = (hours) => {
    if (hours >= 8) return 'Excellent! 🌟';
    if (hours >= 6) return 'Good progress! 👍';
    if (hours >= 4) return 'Keep going! 💪';
    if (hours >= 2) return 'Need more focus 📚';
    return 'Start studying! 🚀';
  };

  const getSleepStatus = (hours) => {
    if (hours >= 7 && hours <= 9) return 'Perfect sleep! 😴';
    if (hours >= 6 && hours <= 10) return 'Good rest! 👍';
    if (hours >= 5 || hours <= 11) return 'Acceptable 😊';
    if (hours < 5) return 'Too little sleep! 😴';
    return 'Too much sleep! ⏰';
  };

  // Calculate weekly averages
  const getWeeklyAverages = () => {
    const weekDates = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      weekDates.push(date.toISOString().split('T')[0]);
    }
    
    const weekLogs = weekDates.map(date => logs[date]).filter(Boolean);
    const avgStudy = weekLogs.length > 0 
      ? weekLogs.reduce((sum, log) => sum + log.studyHours, 0) / weekLogs.length 
      : 0;
    const avgSleep = weekLogs.length > 0 
      ? weekLogs.reduce((sum, log) => sum + log.sleepHours, 0) / weekLogs.length 
      : 0;
    
    return { avgStudy: avgStudy.toFixed(1), avgSleep: avgSleep.toFixed(1), daysLogged: weekLogs.length };
  };

  const weeklyStats = getWeeklyAverages();

  // Prepare calendar marked dates
  const markedDates = {};
  Object.keys(logs).forEach(date => {
    const log = logs[date];
    const studyColor = getStudyColor(log.studyHours);
    markedDates[date] = {
      marked: true,
      dotColor: studyColor,
      selectedColor: studyColor,
    };
  });

  if (selectedDate && activeTab === 'calendar') {
    markedDates[selectedDate] = {
      ...markedDates[selectedDate],
      selected: true,
      selectedColor: colors.primary,
    };
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading study & sleep logs...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Study & Sleep Logs</Text>
        <Text style={styles.subtitle}>
          Track your daily study and sleep cycles, {user?.username}! 📚😴
        </Text>

        {/* Tab Navigation */}
        <Card style={styles.tabCard}>
          <Card.Content>
            <SegmentedButtons
              value={activeTab}
              onValueChange={setActiveTab}
              buttons={[
                { value: 'today', label: 'Today' },
                { value: 'calendar', label: 'Calendar' },
                { value: 'stats', label: 'Statistics' },
              ]}
              style={styles.segmentedButtons}
            />
          </Card.Content>
        </Card>

        {/* Today Tab */}
        {activeTab === 'today' && (
          <>
            <Card style={styles.inputCard}>
              <Card.Content>
                <Text style={styles.cardTitle}>Today's Log</Text>
                <Text style={styles.dateText}>{new Date().toLocaleDateString()}</Text>
                
                {/* Study Hours */}
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>
                    Study Hours: {studyHours.toFixed(1)}h
                  </Text>
                  <Text style={[styles.statusText, { color: getStudyColor(studyHours) }]}>
                    {getStudyStatus(studyHours)}
                  </Text>
                  <View style={styles.controlsContainer}>
                    <IconButton
                      icon="minus"
                      size={20}
                      onPress={() => setStudyHours(Math.max(0, studyHours - 0.5))}
                      style={styles.controlButton}
                    />
                    <TextInput
                      value={studyHours.toString()}
                      onChangeText={(text) => {
                        const value = parseFloat(text) || 0;
                        setStudyHours(Math.min(12, Math.max(0, value)));
                      }}
                      keyboardType="numeric"
                      style={styles.hoursInput}
                      mode="outlined"
                    />
                    <IconButton
                      icon="plus"
                      size={20}
                      onPress={() => setStudyHours(Math.min(12, studyHours + 0.5))}
                      style={styles.controlButton}
                    />
                  </View>
                  <Text style={styles.rangeText}>Range: 0-12 hours</Text>
                </View>

                {/* Sleep Hours */}
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>
                    Sleep Hours: {sleepHours.toFixed(1)}h
                  </Text>
                  <Text style={[styles.statusText, { color: getSleepColor(sleepHours) }]}>
                    {getSleepStatus(sleepHours)}
                  </Text>
                  <View style={styles.controlsContainer}>
                    <IconButton
                      icon="minus"
                      size={20}
                      onPress={() => setSleepHours(Math.max(4, sleepHours - 0.5))}
                      style={styles.controlButton}
                    />
                    <TextInput
                      value={sleepHours.toString()}
                      onChangeText={(text) => {
                        const value = parseFloat(text) || 8;
                        setSleepHours(Math.min(12, Math.max(4, value)));
                      }}
                      keyboardType="numeric"
                      style={styles.hoursInput}
                      mode="outlined"
                    />
                    <IconButton
                      icon="plus"
                      size={20}
                      onPress={() => setSleepHours(Math.min(12, sleepHours + 0.5))}
                      style={styles.controlButton}
                    />
                  </View>
                  <Text style={styles.rangeText}>Range: 4-12 hours</Text>
                </View>

                {/* Notes */}
                <TextInput
                  label="Study Notes"
                  value={studyNotes}
                  onChangeText={setStudyNotes}
                  multiline
                  numberOfLines={2}
                  style={styles.notesInput}
                  mode="outlined"
                  placeholder="What did you study today?"
                />

                <TextInput
                  label="Sleep Notes"
                  value={sleepNotes}
                  onChangeText={setSleepNotes}
                  multiline
                  numberOfLines={2}
                  style={styles.notesInput}
                  mode="outlined"
                  placeholder="How was your sleep quality?"
                />

                <Button
                  mode="contained"
                  onPress={handleSaveLog}
                  style={styles.saveButton}
                  icon="content-save"
                >
                  Save Today's Log
                </Button>
              </Card.Content>
            </Card>
          </>
        )}

        {/* Calendar Tab */}
        {activeTab === 'calendar' && (
          <>
            <Card style={styles.calendarCard}>
              <Card.Content>
                <Text style={styles.cardTitle}>Log History</Text>
                <Calendar
                  onDayPress={(day) => handleDateSelect(day.dateString)}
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
                  Colored dots show study hours: Green (8h+), Yellow (4-6h), Red (&lt;4h)
                </Text>
              </Card.Content>
            </Card>

            {selectedDate && (
              <Card style={styles.selectedDateCard}>
                <Card.Content>
                  <Text style={styles.cardTitle}>
                    {new Date(selectedDate).toLocaleDateString()}
                  </Text>
                  
                  {logs[selectedDate] ? (
                    <View style={styles.logDetails}>
                      <View style={styles.logRow}>
                        <Text style={styles.logLabel}>Study:</Text>
                        <Text style={[styles.logValue, { color: getStudyColor(logs[selectedDate].studyHours) }]}>
                          {logs[selectedDate].studyHours}h
                        </Text>
                      </View>
                      <View style={styles.logRow}>
                        <Text style={styles.logLabel}>Sleep:</Text>
                        <Text style={[styles.logValue, { color: getSleepColor(logs[selectedDate].sleepHours) }]}>
                          {logs[selectedDate].sleepHours}h
                        </Text>
                      </View>
                      {logs[selectedDate].studyNotes && (
                        <Text style={styles.noteText}>
                          Study: {logs[selectedDate].studyNotes}
                        </Text>
                      )}
                      {logs[selectedDate].sleepNotes && (
                        <Text style={styles.noteText}>
                          Sleep: {logs[selectedDate].sleepNotes}
                        </Text>
                      )}
                    </View>
                  ) : (
                    <Text style={styles.noLogText}>No log for this date</Text>
                  )}
                </Card.Content>
              </Card>
            )}
          </>
        )}

        {/* Statistics Tab */}
        {activeTab === 'stats' && (
          <Card style={styles.statsCard}>
            <Card.Content>
              <Text style={styles.cardTitle}>Weekly Statistics</Text>
              
              <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{weeklyStats.avgStudy}h</Text>
                  <Text style={styles.statLabel}>Avg Study/Day</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{weeklyStats.avgSleep}h</Text>
                  <Text style={styles.statLabel}>Avg Sleep/Day</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{weeklyStats.daysLogged}</Text>
                  <Text style={styles.statLabel}>Days Logged</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{Object.keys(logs).length}</Text>
                  <Text style={styles.statLabel}>Total Logs</Text>
                </View>
              </View>

              <View style={styles.tipsContainer}>
                <Text style={styles.tipsTitle}>💡 Healthy Habits</Text>
                <Text style={styles.tipText}>
                  • Study: 6-8 hours daily for optimal learning{'\n'}
                  • Sleep: 7-9 hours for proper rest and recovery{'\n'}
                  • Take regular breaks during study sessions{'\n'}
                  • Maintain consistent sleep schedule{'\n'}
                  • Track patterns to identify what works best
                </Text>
              </View>
            </Card.Content>
          </Card>
        )}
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
  tabCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  segmentedButtons: {
    backgroundColor: colors.background,
  },
  inputCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 16,
    textAlign: 'center',
    fontFamily: 'Oswald-Medium',
  },
  dateText: {
    fontSize: 14,
    color: colors.placeholder,
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: 'Oswald-Regular',
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Regular',
  },
  statusText: {
    fontSize: 14,
    marginBottom: 12,
    fontFamily: 'Oswald-Regular',
  },
  controlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  controlButton: {
    margin: 0,
  },
  hoursInput: {
    width: 80,
    textAlign: 'center',
    marginHorizontal: 8,
  },
  rangeText: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
    fontFamily: 'Oswald-Regular',
  },
  notesInput: {
    marginBottom: 16,
  },
  saveButton: {
    marginTop: 8,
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
  selectedDateCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  logDetails: {
    marginTop: 8,
  },
  logRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  logLabel: {
    fontSize: 16,
    color: colors.text,
    fontFamily: 'Oswald-Regular',
  },
  logValue: {
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'Oswald-Bold',
  },
  noteText: {
    fontSize: 14,
    color: colors.text,
    marginTop: 8,
    fontStyle: 'italic',
    fontFamily: 'Oswald-Regular',
  },
  noLogText: {
    fontSize: 16,
    color: colors.placeholder,
    textAlign: 'center',
    fontStyle: 'italic',
    fontFamily: 'Oswald-Regular',
  },
  statsCard: {
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 4,
    fontFamily: 'Oswald-Bold',
  },
  statLabel: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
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
  loadingContainer: {
    flex: 1,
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

export default StudySleepLogsScreen;