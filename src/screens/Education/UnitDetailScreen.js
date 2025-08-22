import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';
import { Button, Card, TextInput, Checkbox, FAB, Dialog, Portal } from 'react-native-paper';
import { useRoute } from '@react-navigation/native';
import axios from 'axios';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { colors, commonStyles } from '../../utils/theme';
import { API } from '../../utils/constants';

const UnitDetailScreen = () => {
  const route = useRoute();
  const { user, token } = useAuth();
  const { showSuccess, showError } = useToast();
  
  const { 
    subjectCode, 
    unitId, 
    unitName, 
    subjectName, 
    subjectColor 
  } = route.params;

  const [tasks, setTasks] = useState([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Fetch tasks when component mounts
  useEffect(() => {
    fetchTasks();
  }, []);
  
  const fetchTasks = async () => {
    try {
      setLoading(true);
      // Use the correct unit-specific endpoint
      const response = await axios.get(
        `${API.BASE_URL}/education/subject/${subjectCode}/unit/${unitId}/tasks`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      setTasks(response.data.tasks || []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      showError('Failed to load tasks');
      setTasks([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async () => {
    if (!newTaskTitle.trim()) {
      showError('Please enter a task title');
      return;
    }

    try {
      // Use the correct unit-specific endpoint
      const response = await axios.post(
        `${API.BASE_URL}/education/subject/${subjectCode}/unit/${unitId}/task`,
        {
          title: newTaskTitle.trim(),
          description: newTaskDescription.trim()
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      // Add the new task to the state
      setTasks(prevTasks => [...prevTasks, response.data.task]);
      setNewTaskTitle('');
      setNewTaskDescription('');
      setShowAddDialog(false);
      
      showSuccess(`Task "${response.data.task.title}" added successfully! ✅`);
    } catch (error) {
      console.error('Error adding task:', error);
      showError('Failed to add task');
    }
  };

  const toggleTaskCompletion = async (taskId) => {
    try {
      const task = tasks.find(t => t.id === taskId);
      if (!task) return;
      
      const updatedCompleted = !task.completed;
      
      if (updatedCompleted) {
        // Task is being marked as completed - update in backend
        await axios.put(
          `${API.BASE_URL}/education/subject/${subjectCode}/unit/${unitId}/task/${taskId}`,
          {
            title: task.title,
            description: task.description,
            completed: updatedCompleted
          },
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        
        // Update in the state
        setTasks(prevTasks =>
          prevTasks.map(t =>
            t.id === taskId
              ? { ...t, completed: updatedCompleted }
              : t
          )
        );
        
        showSuccess(`Task "${task.title}" completed! 🎉`);
      } else {
        // Task is being unchecked - just update local state
        // (We could also delete from backend here if needed)
        setTasks(prevTasks =>
          prevTasks.map(t =>
            t.id === taskId
              ? { ...t, completed: updatedCompleted }
              : t
          )
        );
      }
    } catch (error) {
      console.error('Error updating task:', error);
      showError('Failed to update task');
    }
  };

  const deleteTask = async (taskId) => {
    try {
      // Delete from backend using unit-specific endpoint
      await axios.delete(
        `${API.BASE_URL}/education/subject/${subjectCode}/unit/${unitId}/task/${taskId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Remove from state
      setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
      showSuccess('Task deleted successfully');
    } catch (error) {
      console.error('Error deleting task:', error);
      showError('Failed to delete task');
    }
  };

  const completedTasks = tasks.filter(task => task.completed).length;
  const progress = tasks.length > 0 ? completedTasks / tasks.length : 0;

  const renderTaskCard = ({ item }) => (
    <Card style={styles.taskCard}>
      <Card.Content>
        <View style={styles.taskHeader}>
          <Checkbox
            status={item.completed ? 'checked' : 'unchecked'}
            onPress={() => toggleTaskCompletion(item.id)}
            color={subjectColor}
          />
          <View style={styles.taskInfo}>
            <Text style={[
              styles.taskTitle,
              item.completed && styles.completedTaskTitle
            ]}>
              {item.title}
            </Text>
            {item.description && (
              <Text style={styles.taskDescription}>
                {item.description}
              </Text>
            )}
            <Text style={styles.taskDate}>
              Created: {new Date(item.created_at).toLocaleDateString()}
            </Text>
          </View>
          <Button
            mode="text"
            onPress={() => deleteTask(item.id)}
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
        <Card style={[styles.headerCard, { backgroundColor: subjectColor }]}>
          <Card.Content>
            <Text style={styles.subjectCode}>{subjectCode}</Text>
            <Text style={styles.unitTitle}>Unit {unitId}</Text>
            <Text style={styles.unitName}>{unitName}</Text>
            
            {tasks.length > 0 && (
              <View style={styles.progressContainer}>
                <Text style={styles.progressText}>
                  {completedTasks} / {tasks.length} tasks completed
                </Text>
                <Text style={styles.progressPercentage}>
                  {Math.round(progress * 100)}% Complete
                </Text>
              </View>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.infoCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Unit Overview</Text>
            <Text style={styles.infoText}>
              This unit is part of {subjectName}. Use the task management system below to organize your study activities, assignments, and notes for this unit.
            </Text>
            
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{tasks.length}</Text>
                <Text style={styles.statLabel}>Total Tasks</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{completedTasks}</Text>
                <Text style={styles.statLabel}>Completed</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{tasks.length - completedTasks}</Text>
                <Text style={styles.statLabel}>Remaining</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <View style={styles.tasksSection}>
          <Text style={styles.sectionTitle}>Tasks</Text>
          {tasks.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Card.Content>
                <Text style={styles.emptyText}>
                  No tasks yet. Add your first task to get started! 📝
                </Text>
              </Card.Content>
            </Card>
          ) : (
            <FlatList
              data={tasks}
              renderItem={renderTaskCard}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </ScrollView>

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: subjectColor }]}
        onPress={() => setShowAddDialog(true)}
        label="Add Task"
      />

      <Portal>
        <Dialog visible={showAddDialog} onDismiss={() => setShowAddDialog(false)}>
          <Dialog.Title>Add New Task</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Task Title"
              value={newTaskTitle}
              onChangeText={setNewTaskTitle}
              style={styles.dialogInput}
              mode="outlined"
            />
            <TextInput
              label="Description (Optional)"
              value={newTaskDescription}
              onChangeText={setNewTaskDescription}
              multiline
              numberOfLines={3}
              style={styles.dialogInput}
              mode="outlined"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onPress={handleAddTask} mode="contained">Add Task</Button>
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
    paddingBottom: 100, // Space for FAB
  },
  headerCard: {
    marginBottom: 20,
    ...commonStyles.shadow,
  },
  subjectCode: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
    opacity: 0.9,
    fontFamily: 'Oswald-Medium',
  },
  unitTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 4,
    fontFamily: 'Oswald-Medium',
  },
  unitName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 8,
    lineHeight: 26,
    fontFamily: 'Oswald-Bold',
  },
  progressContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  progressText: {
    fontSize: 14,
    color: 'white',
    fontFamily: 'Oswald-Regular',
  },
  progressPercentage: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 4,
    fontFamily: 'Oswald-Medium',
  },
  infoCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 12,
    fontFamily: 'Oswald-Medium',
  },
  infoText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    marginBottom: 16,
    fontFamily: 'Oswald-Regular',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
    fontFamily: 'Oswald-Bold',
  },
  statLabel: {
    fontSize: 12,
    color: colors.placeholder,
    marginTop: 4,
    fontFamily: 'Oswald-Regular',
  },
  tasksSection: {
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
  taskCard: {
    marginBottom: 12,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  taskInfo: {
    flex: 1,
    marginLeft: 8,
    marginRight: 8,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Medium',
  },
  completedTaskTitle: {
    textDecorationLine: 'line-through',
    color: colors.placeholder,
  },
  taskDescription: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Regular',
  },
  taskDate: {
    fontSize: 12,
    color: colors.placeholder,
    fontFamily: 'Oswald-Regular',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  dialogInput: {
    marginBottom: 12,
  },
});

export default UnitDetailScreen;