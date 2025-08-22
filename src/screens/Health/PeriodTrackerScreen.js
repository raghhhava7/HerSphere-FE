import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';
import { Button, Card, TextInput, Switch, SegmentedButtons, Chip, ActivityIndicator } from 'react-native-paper';
import { Calendar } from 'react-native-calendars';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { colors, commonStyles } from '../../utils/theme';
import { periodService } from '../../services/healthService';

const PeriodTrackerScreen = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  
  const [selectedDate, setSelectedDate] = useState('');
  const [notes, setNotes] = useState('');
  const [painLevel, setPainLevel] = useState('');
  const [isActive, setIsActive] = useState(false);
  const [periodEntries, setPeriodEntries] = useState({});
  const [activeTab, setActiveTab] = useState('tracker');
  const [loading, setLoading] = useState(true);

  // Load period entries from database when component mounts
  useEffect(() => {
    loadPeriodEntries();
  }, []);

  const loadPeriodEntries = async () => {
    try {
      setLoading(true);
      const result = await periodService.getEntries();
      if (result.success) {
        // Transform backend data to match frontend format
        const transformedEntries = {};
        result.data.forEach(entry => {
          const date = entry.pain_start_date;
          // Parse notes to extract isActive, painLevel, and notes
          const notesText = entry.notes || '';
          const isActiveMatch = notesText.match(/Active: (true|false)/);
          const painLevelMatch = notesText.match(/Pain Level: (\d+)\/10/);
          const notesMatch = notesText.match(/Notes: (.+)$/);
          
          transformedEntries[date] = {
            date,
            isActive: isActiveMatch ? isActiveMatch[1] === 'true' : false,
            painLevel: painLevelMatch ? painLevelMatch[1] : '0',
            notes: notesMatch ? notesMatch[1] : '',
            timestamp: entry.created_at,
          };
        });
        setPeriodEntries(transformedEntries);
      } else {
        showError(result.error);
      }
    } catch (error) {
      showError('Failed to load period entries');
    } finally {
      setLoading(false);
    }
  };

  const handleSavePeriodData = async () => {
    if (!selectedDate) {
      showError('Please select a date');
      return;
    }

    try {
      // Save to backend database
      const result = await periodService.addEntry(
        selectedDate,
        isActive,
        painLevel || '0',
        notes || ''
      );

      if (result.success) {
        showSuccess('Period data saved successfully! 🩸');
        
        // Reset form
        setNotes('');
        setPainLevel('');
        setIsActive(false);
        setSelectedDate('');
        
        // Reload data from database
        await loadPeriodEntries();
      } else {
        showError(result.error);
      }
    } catch (error) {
      showError('Failed to save period data. Please try again.');
    }
  };

  // Get monthly entries organized by month
  const getMonthlyEntries = () => {
    const monthlyData = {};
    Object.keys(periodEntries).forEach(date => {
      const monthKey = date.substring(0, 7); // YYYY-MM format
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = [];
      }
      monthlyData[monthKey].push(periodEntries[date]);
    });
    return monthlyData;
  };

  const monthlyEntries = getMonthlyEntries();

  const markedDates = {
    [selectedDate]: {
      selected: true,
      selectedColor: colors.primary,
    },
    // Mark dates with period entries
    ...Object.keys(periodEntries).reduce((acc, date) => {
      acc[date] = {
        ...acc[date],
        marked: true,
        dotColor: periodEntries[date].isActive ? '#E91E63' : '#FFC107',
      };
      return acc;
    }, {}),
  };

  const renderMonthlyEntry = ({ item }) => (
    <Card style={styles.entryCard}>
      <Card.Content>
        <View style={styles.entryHeader}>
          <Text style={styles.entryDate}>{new Date(item.date).toLocaleDateString()}</Text>
          <Chip 
            mode="flat" 
            style={[styles.statusChip, { backgroundColor: item.isActive ? '#E91E63' : '#FFC107' }]}
            textStyle={{ color: 'white' }}
          >
            {item.isActive ? 'Active' : 'Inactive'}
          </Chip>
        </View>
        {item.painLevel && (
          <Text style={styles.entryDetail}>Pain Level: {item.painLevel}/10</Text>
        )}
        {item.notes && (
          <Text style={styles.entryNotes}>{item.notes}</Text>
        )}
      </Card.Content>
    </Card>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Period Tracker</Text>
        <Text style={styles.subtitle}>
          Track your menstrual cycle, {user?.username}
        </Text>

        {/* Tab Navigation */}
        <Card style={styles.tabCard}>
          <Card.Content>
            <SegmentedButtons
              value={activeTab}
              onValueChange={setActiveTab}
              buttons={[
                { value: 'tracker', label: 'Tracker' },
                { value: 'monthly', label: 'Monthly Notes' },
              ]}
              style={styles.segmentedButtons}
            />
          </Card.Content>
        </Card>

        {/* Tracker Tab */}
        {activeTab === 'tracker' && (
          <>
            <Card style={styles.calendarCard}>
              <Card.Content>
                <Text style={styles.cardTitle}>Select Date</Text>
                <Calendar
                  onDayPress={(day) => setSelectedDate(day.dateString)}
                  markedDates={markedDates}
                  theme={{
                    selectedDayBackgroundColor: colors.primary,
                    todayTextColor: colors.primary,
                    arrowColor: colors.primary,
                  }}
                />
                <Text style={styles.calendarNote}>
                  Pink dots = Active period, Yellow dots = Inactive/Notes
                </Text>
              </Card.Content>
            </Card>

            <Card style={styles.inputCard}>
              <Card.Content>
                <Text style={styles.cardTitle}>Period Details</Text>
                {selectedDate && (
                  <Text style={styles.selectedDateText}>
                    Selected: {new Date(selectedDate).toLocaleDateString()}
                  </Text>
                )}
                
                <View style={styles.switchContainer}>
                  <Text style={styles.switchLabel}>Period Active</Text>
                  <Switch
                    value={isActive}
                    onValueChange={setIsActive}
                    color={colors.primary}
                  />
                </View>

                <TextInput
                  label="Pain Level (1-10)"
                  value={painLevel}
                  onChangeText={setPainLevel}
                  keyboardType="numeric"
                  style={styles.input}
                  mode="outlined"
                />

                <TextInput
                  label="Notes & Symptoms"
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                  numberOfLines={3}
                  style={styles.input}
                  mode="outlined"
                />

                <Button
                  mode="contained"
                  onPress={handleSavePeriodData}
                  style={styles.saveButton}
                  icon="content-save"
                  disabled={!selectedDate}
                >
                  Save Period Data
                </Button>
              </Card.Content>
            </Card>

            <Card style={styles.statsCard}>
              <Card.Content>
                <Text style={styles.cardTitle}>Cycle Overview</Text>
                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>{Object.keys(periodEntries).length}</Text>
                    <Text style={styles.statLabel}>Total Entries</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                      {Object.values(periodEntries).filter(entry => entry.isActive).length}
                    </Text>
                    <Text style={styles.statLabel}>Active Days</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                      {Object.keys(monthlyEntries).length}
                    </Text>
                    <Text style={styles.statLabel}>Months Tracked</Text>
                  </View>
                </View>
              </Card.Content>
            </Card>
          </>
        )}

        {/* Monthly Notes Tab */}
        {activeTab === 'monthly' && (
          <>
            <Card style={styles.monthlyOverviewCard}>
              <Card.Content>
                <Text style={styles.cardTitle}>Monthly Period Notes</Text>
                <Text style={styles.monthlySubtitle}>
                  View your period entries organized by month
                </Text>
              </Card.Content>
            </Card>

            {Object.keys(monthlyEntries).length === 0 ? (
              <Card style={styles.emptyCard}>
                <Card.Content>
                  <Text style={styles.emptyText}>
                    No period entries yet. Start tracking to see monthly notes here! 🩸
                  </Text>
                </Card.Content>
              </Card>
            ) : (
              Object.keys(monthlyEntries)
                .sort((a, b) => b.localeCompare(a)) // Sort by month descending
                .map(month => (
                  <Card key={month} style={styles.monthCard}>
                    <Card.Content>
                      <Text style={styles.monthTitle}>
                        {new Date(month + '-01').toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'long' 
                        })}
                      </Text>
                      <Text style={styles.monthStats}>
                        {monthlyEntries[month].length} entries • {' '}
                        {monthlyEntries[month].filter(entry => entry.isActive).length} active days
                      </Text>
                      
                      <FlatList
                        data={monthlyEntries[month].sort((a, b) => b.date.localeCompare(a.date))}
                        renderItem={renderMonthlyEntry}
                        keyExtractor={(item) => item.date}
                        scrollEnabled={false}
                        showsVerticalScrollIndicator={false}
                      />
                    </Card.Content>
                  </Card>
                ))
            )}
          </>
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
  calendarCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  inputCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  statsCard: {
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
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  switchLabel: {
    fontSize: 16,
    color: colors.text,
    fontFamily: 'Oswald-Regular',
  },
  input: {
    marginBottom: 16,
  },
  saveButton: {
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
  tabCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  segmentedButtons: {
    backgroundColor: colors.background,
  },
  calendarNote: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
    marginTop: 12,
    fontStyle: 'italic',
    fontFamily: 'Oswald-Regular',
  },
  selectedDateText: {
    fontSize: 14,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: 16,
    fontFamily: 'Oswald-Regular',
  },
  monthlyOverviewCard: {
    marginBottom: 20,
    backgroundColor: colors.primary,
    ...commonStyles.shadow,
  },
  monthlySubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    fontFamily: 'Oswald-Regular',
  },
  emptyCard: {
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  emptyText: {
    fontSize: 16,
    color: colors.placeholder,
    textAlign: 'center',
    fontStyle: 'italic',
    fontFamily: 'Oswald-Regular',
  },
  monthCard: {
    marginBottom: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  monthTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 4,
    fontFamily: 'Oswald-Medium',
  },
  monthStats: {
    fontSize: 12,
    color: colors.placeholder,
    marginBottom: 12,
    fontFamily: 'Oswald-Regular',
  },
  entryCard: {
    marginBottom: 8,
    backgroundColor: colors.background,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  entryDate: {
    fontSize: 14,
    color: colors.text,
    fontFamily: 'Oswald-Regular',
  },
  statusChip: {
    backgroundColor: colors.primary,
  },
  entryDetail: {
    fontSize: 12,
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Regular',
  },
  entryNotes: {
    fontSize: 12,
    color: colors.placeholder,
    fontStyle: 'italic',
    fontFamily: 'Oswald-Regular',
  },
});

export default PeriodTrackerScreen;