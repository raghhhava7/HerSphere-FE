import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';
import { Button, Card, TextInput, Checkbox, FAB, Dialog, Portal, Chip, ActivityIndicator } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { colors, commonStyles } from '../../utils/theme';
import { exerciseService } from '../../services/healthService';

const ExerciseLogScreen = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  
  const [exercises, setExercises] = useState([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newExerciseName, setNewExerciseName] = useState('');
  const [newExerciseDuration, setNewExerciseDuration] = useState('');
  const [newExerciseType, setNewExerciseType] = useState('');
  const [loading, setLoading] = useState(true);

  // Get user-specific storage key for exercise completion
  const getExerciseCompletionKey = () => {
    const today = new Date().toISOString().split('T')[0];
    return `exercise_completion_${user?.id}_${today}`;
  };

  // Load exercise entries from database when component mounts
  useEffect(() => {
    loadExerciseEntries();
  }, []);

  // Load completion status from AsyncStorage
  const loadCompletionStatus = async (exerciseList) => {
    try {
      const completionKey = getExerciseCompletionKey();
      const storedCompletions = await AsyncStorage.getItem(completionKey);
      
      if (storedCompletions) {
        const completions = JSON.parse(storedCompletions);
        return exerciseList.map(exercise => ({
          ...exercise,
          completed: completions[exercise.id] || false
        }));
      }
      
      return exerciseList;
    } catch (error) {
      console.error('Error loading completion status:', error);
      return exerciseList;
    }
  };

  // Save completion status to AsyncStorage
  const saveCompletionStatus = async (exerciseList) => {
    try {
      const completionKey = getExerciseCompletionKey();
      const completions = {};
      
      exerciseList.forEach(exercise => {
        if (exercise.completed) {
          completions[exercise.id] = true;
        }
      });
      
      await AsyncStorage.setItem(completionKey, JSON.stringify(completions));
    } catch (error) {
      console.error('Error saving completion status:', error);
    }
  };

  const loadExerciseEntries = async () => {
    try {
      setLoading(true);
      const result = await exerciseService.getEntries();
      if (result.success) {
        // Transform backend data to match frontend format
        const transformedExercises = result.data.map(entry => ({
          id: entry.id,
          name: entry.activity_type,
          duration: Math.floor(entry.footsteps / 100), // Convert footsteps to approximate duration
          type: 'Walking', // Default type based on footsteps
          completed: false, // New exercises should start as uncompleted
          date: entry.date,
          createdAt: entry.created_at,
          footsteps: entry.footsteps
        }));
        
        // Load completion status from AsyncStorage
        const exercisesWithCompletion = await loadCompletionStatus(transformedExercises);
        setExercises(exercisesWithCompletion);
      } else {
        showError(result.error);
      }
    } catch (error) {
      showError('Failed to load exercise entries');
    } finally {
      setLoading(false);
    }
  };

  const exerciseTypes = ['Cardio', 'Strength', 'Flexibility', 'Sports', 'Walking', 'Running', 'Yoga', 'Other'];

  const handleAddExercise = async () => {
    if (!newExerciseName.trim() || !newExerciseDuration.trim()) {
      showError('Please enter exercise name and duration');
      return;
    }

    try {
      const today = new Date().toISOString().split('T')[0];
      const duration = parseInt(newExerciseDuration);
      const footsteps = duration * 100; // Convert duration to approximate footsteps

      // Save to backend database
      const result = await exerciseService.addEntry(
        today,
        newExerciseName.trim(),
        footsteps
      );

      if (result.success) {
        showSuccess(`Exercise "${newExerciseName.trim()}" added successfully! 💪`);
        
        // Clear form
        setNewExerciseName('');
        setNewExerciseDuration('');
        setNewExerciseType('');
        setShowAddDialog(false);
        
        // Reload exercises from database
        await loadExerciseEntries();
      } else {
        showError(result.error);
      }
    } catch (error) {
      showError('Failed to add exercise. Please try again.');
    }
  };

  const toggleExerciseCompletion = async (exerciseId) => {
    try {
      const exercise = exercises.find(e => e.id === exerciseId);
      if (!exercise) return;
      
      const newCompletedStatus = !exercise.completed;
      
      // Update local state immediately for better UX
      const updatedExercises = exercises.map(e =>
        e.id === exerciseId
          ? { ...e, completed: newCompletedStatus }
          : e
      );
      
      setExercises(updatedExercises);
      
      // Save completion status to AsyncStorage for persistence
      await saveCompletionStatus(updatedExercises);
      
      if (newCompletedStatus) {
        showSuccess(`Great job! "${exercise.name}" completed! 🎉`);
      }
    } catch (error) {
      console.error('Error updating exercise completion:', error);
      showError('Failed to update exercise completion');
    }
  };

  const deleteExercise = async (exerciseId) => {
    try {
      // Delete from backend database first
      const result = await exerciseService.deleteEntry(exerciseId);
      
      if (result.success) {
        // Remove from local state only if backend deletion was successful
        setExercises(prevExercises => prevExercises.filter(exercise => exercise.id !== exerciseId));
        showSuccess('Exercise deleted successfully');
      } else {
        showError(result.error || 'Failed to delete exercise');
      }
    } catch (error) {
      console.error('Delete exercise error:', error);
      showError('Failed to delete exercise');
    }
  };

  const completedExercises = exercises.filter(exercise => exercise.completed).length;
  const totalDuration = exercises
    .filter(exercise => exercise.completed)
    .reduce((sum, exercise) => sum + exercise.duration, 0);

  const getTypeColor = (type) => {
    const colors = {
      'Cardio': '#FF6B6B',
      'Strength': '#4ECDC4',
      'Flexibility': '#45B7D1',
      'Sports': '#96CEB4',
      'Walking': '#FFEAA7',
      'Running': '#DDA0DD',
      'Yoga': '#98D8C8',
      'Other': '#F7DC6F'
    };
    return colors[type] || colors.Other;
  };

  const renderExerciseCard = ({ item }) => (
    <Card style={styles.exerciseCard}>
      <Card.Content>
        <View style={styles.exerciseHeader}>
          <Checkbox
            status={item.completed ? 'checked' : 'unchecked'}
            onPress={() => toggleExerciseCompletion(item.id)}
            color={colors.primary}
          />
          <View style={styles.exerciseInfo}>
            <Text style={[
              styles.exerciseTitle,
              item.completed && styles.completedExerciseTitle
            ]}>
              {item.name}
            </Text>
            <View style={styles.exerciseDetails}>
              <Chip 
                mode="outlined" 
                style={[styles.typeChip, { borderColor: getTypeColor(item.type) }]}
                textStyle={{ color: getTypeColor(item.type) }}
              >
                {item.type}
              </Chip>
              <Text style={styles.durationText}>{item.duration} min</Text>
            </View>
            <Text style={styles.exerciseDate}>
              {new Date(item.date).toLocaleDateString()}
            </Text>
          </View>
          <Button
            mode="text"
            onPress={() => deleteExercise(item.id)}
            textColor={colors.error}
            compact
          >
            Delete
          </Button>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <Card style={styles.statsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Today's Exercise Summary</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{exercises.length}</Text>
                <Text style={styles.statLabel}>Total Exercises</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{completedExercises}</Text>
                <Text style={styles.statLabel}>Completed</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{totalDuration}</Text>
                <Text style={styles.statLabel}>Minutes</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <View style={styles.exercisesSection}>
          <Text style={styles.sectionTitle}>Exercise Tasks</Text>
          {exercises.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Card.Content>
                <Text style={styles.emptyText}>
                  No exercises planned yet. Add your first exercise to get started! 💪
                </Text>
              </Card.Content>
            </Card>
          ) : (
            <FlatList
              data={exercises}
              renderItem={renderExerciseCard}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>

        <Card style={styles.tipsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>💡 Exercise Tips</Text>
            <Text style={styles.tipText}>
              • Start with 10-15 minutes daily{'\n'}
              • Mix cardio and strength training{'\n'}
              • Stay consistent rather than intense{'\n'}
              • Listen to your body and rest when needed{'\n'}
              • Track your progress to stay motivated
            </Text>
          </Card.Content>
        </Card>
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setShowAddDialog(true)}
        label="Add Exercise"
      />

      <Portal>
        <Dialog visible={showAddDialog} onDismiss={() => setShowAddDialog(false)}>
          <Dialog.Title>Add New Exercise</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Exercise Name"
              value={newExerciseName}
              onChangeText={setNewExerciseName}
              style={styles.dialogInput}
              mode="outlined"
              placeholder="e.g., Morning Walk, Push-ups"
            />
            <TextInput
              label="Duration (minutes)"
              value={newExerciseDuration}
              onChangeText={setNewExerciseDuration}
              keyboardType="numeric"
              style={styles.dialogInput}
              mode="outlined"
            />
            <TextInput
              label="Exercise Type"
              value={newExerciseType}
              onChangeText={setNewExerciseType}
              style={styles.dialogInput}
              mode="outlined"
              placeholder="e.g., Cardio, Strength, Yoga"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onPress={handleAddExercise} mode="contained">Add Exercise</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  statsCard: {
    marginBottom: 20,
    backgroundColor: colors.primary,
    ...commonStyles.shadow,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 16,
    textAlign: 'center',
    fontFamily: 'Oswald-Medium',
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
    color: 'white',
    fontFamily: 'Oswald-Bold',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    fontFamily: 'Oswald-Regular',
  },
  exercisesSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
    fontFamily: 'Oswald-Medium',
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
  exerciseCard: {
    marginBottom: 12,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  exerciseInfo: {
    flex: 1,
    marginLeft: 8,
    marginRight: 8,
  },
  exerciseTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
    fontFamily: 'Oswald-Medium',
  },
  completedExerciseTitle: {
    textDecorationLine: 'line-through',
    color: colors.placeholder,
  },
  exerciseDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  typeChip: {
    marginRight: 8,
    backgroundColor: 'transparent',
  },
  durationText: {
    fontSize: 14,
    color: colors.text,
    fontFamily: 'Oswald-Regular',
  },
  exerciseDate: {
    fontSize: 12,
    color: colors.placeholder,
    fontFamily: 'Oswald-Regular',
  },
  tipsCard: {
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  tipText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    fontFamily: 'Oswald-Regular',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary,
  },
  dialogInput: {
    marginBottom: 12,
  },
});

export default ExerciseLogScreen;