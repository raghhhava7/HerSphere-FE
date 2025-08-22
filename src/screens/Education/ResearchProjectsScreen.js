import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, ActivityIndicator } from 'react-native';
import { Button, Card, TextInput, Checkbox, FAB, Dialog, Portal, Chip } from 'react-native-paper';
import axios from 'axios';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { colors, commonStyles } from '../../utils/theme';
import { API } from '../../utils/constants';

const ResearchProjectsScreen = () => {
  const { user, token } = useAuth();
  const { showSuccess, showError } = useToast();
  
  const [subjects] = useState([
    {
      id: 1,
      name: 'MICROECONOMIC THEORY AND ANALYSIS-I',
      code: 'ECO525',
      color: '#2E7D32',
      tasks: [],
    },
    {
      id: 2,
      name: 'MACROECONOMIC THEORY AND ANALYSIS-I',
      code: 'ECO526',
      color: '#1976D2',
      tasks: [],
    },
    {
      id: 3,
      name: 'ECONOMIC THOUGHT',
      code: 'ECO527',
      color: '#7B1FA2',
      tasks: [],
    },
    {
      id: 4,
      name: 'FUNDAMENTALS OF RESEARCH',
      code: 'GEN530',
      color: '#F57C00',
      tasks: [],
    },
    {
      id: 5,
      name: 'CAREER PLANNING',
      code: 'MGN500M',
      color: '#D32F2F',
      tasks: [],
    },
    {
      id: 6,
      name: 'STATISTICAL METHODS IN ECONOMICS',
      code: 'QTT502',
      color: '#388E3C',
      tasks: [],
    },
  ]);
  
  const [subjectTasks, setSubjectTasks] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [showAddTaskDialog, setShowAddTaskDialog] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskType, setNewTaskType] = useState('');

  // Load tasks from database when component mounts
  useEffect(() => {
    loadAllSubjectTasks();
  }, []);

  const loadAllSubjectTasks = async () => {
    try {
      setLoading(true);
      const taskPromises = subjects.map(async (subject) => {
        try {
          const response = await axios.get(
            `${API.BASE_URL}/education/research/subject/${subject.code}/tasks`,
            {
              headers: { Authorization: `Bearer ${token}` }
            }
          );
          return { subjectCode: subject.code, tasks: response.data.tasks || [] };
        } catch (error) {
          console.error(`Error loading tasks for ${subject.code}:`, error);
          return { subjectCode: subject.code, tasks: [] };
        }
      });

      const results = await Promise.all(taskPromises);
      const tasksMap = {};
      results.forEach(({ subjectCode, tasks }) => {
        tasksMap[subjectCode] = tasks;
      });
      
      setSubjectTasks(tasksMap);
    } catch (error) {
      console.error('Error loading subject tasks:', error);
      showError('Failed to load research tasks');
    } finally {
      setLoading(false);
    }
  };

  const taskTypes = ['Literature Review', 'Data Collection', 'Analysis', 'Writing', 'Presentation', 'Other'];

  const handleAddTask = async () => {
    if (!newTaskTitle.trim() || !selectedSubject) {
      showError('Please enter a task title');
      return;
    }

    try {
      const response = await axios.post(
        `${API.BASE_URL}/education/research/subject/${selectedSubject.code}/task`,
        {
          title: newTaskTitle.trim(),
          description: newTaskDescription.trim(),
          type: newTaskType || 'Other',
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      // Add the new task to the state
      setSubjectTasks(prev => ({
        ...prev,
        [selectedSubject.code]: [...(prev[selectedSubject.code] || []), response.data.task]
      }));

      setNewTaskTitle('');
      setNewTaskDescription('');
      setNewTaskType('');
      setShowAddTaskDialog(false);
      
      showSuccess(`Research task "${response.data.task.title}" added to ${selectedSubject.code}! 🔬`);
    } catch (error) {
      console.error('Error adding research task:', error);
      showError('Failed to add research task');
    }
  };

  const toggleTaskCompletion = async (subjectCode, taskId) => {
    try {
      const task = subjectTasks[subjectCode]?.find(t => t.id === taskId);
      if (!task) return;
      
      const updatedCompleted = !task.completed;
      
      // Update in backend
      await axios.put(
        `${API.BASE_URL}/education/research/subject/${subjectCode}/task/${taskId}`,
        {
          title: task.title,
          description: task.description,
          type: task.type,
          completed: updatedCompleted,
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Update in state
      setSubjectTasks(prev => ({
        ...prev,
        [subjectCode]: prev[subjectCode]?.map(t =>
          t.id === taskId
            ? { ...t, completed: updatedCompleted }
            : t
        ) || []
      }));

      if (updatedCompleted) {
        showSuccess(`Research task "${task.title}" completed! 🎉`);
      }
    } catch (error) {
      console.error('Error updating research task:', error);
      showError('Failed to update research task');
    }
  };

  const deleteTask = async (subjectCode, taskId) => {
    try {
      await axios.delete(
        `${API.BASE_URL}/education/research/subject/${subjectCode}/task/${taskId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Remove from state
      setSubjectTasks(prev => ({
        ...prev,
        [subjectCode]: prev[subjectCode]?.filter(task => task.id !== taskId) || []
      }));
      showSuccess('Research task deleted successfully');
    } catch (error) {
      console.error('Error deleting research task:', error);
      showError('Failed to delete research task');
    }
  };

  const getTaskTypeColor = (type) => {
    const colors = {
      'Literature Review': '#3F51B5',
      'Data Collection': '#FF9800',
      'Analysis': '#4CAF50',
      'Writing': '#E91E63',
      'Presentation': '#9C27B0',
      'Other': '#607D8B'
    };
    return colors[type] || colors.Other;
  };

  const renderTaskItem = (task, subjectCode) => (
    <View key={task.id} style={styles.taskItem}>
      <Checkbox
        status={task.completed ? 'checked' : 'unchecked'}
        onPress={() => toggleTaskCompletion(subjectCode, task.id)}
        color={colors.primary}
      />
      <View style={styles.taskInfo}>
        <Text style={[
          styles.taskTitle,
          task.completed && styles.completedTaskTitle
        ]}>
          {task.title}
        </Text>
        {task.description && (
          <Text style={styles.taskDescription}>
            {task.description}
          </Text>
        )}
        <Chip 
          mode="outlined" 
          style={[styles.typeChip, { borderColor: getTaskTypeColor(task.type) }]}
          textStyle={{ color: getTaskTypeColor(task.type) }}
        >
          {task.type}
        </Chip>
      </View>
      <Button
        mode="text"
        onPress={() => deleteTask(subjectCode, task.id)}
        textColor={colors.error}
        compact
      >
        Delete
      </Button>
    </View>
  );

  const renderSubjectCard = ({ item }) => {
    const tasks = subjectTasks[item.code] || [];
    const completedTasks = tasks.filter(task => task.completed).length;
    
    return (
      <Card style={[styles.subjectCard, { borderLeftColor: item.color }]}>
        <Card.Content>
          <View style={styles.subjectHeader}>
            <View style={styles.subjectInfo}>
              <Text style={styles.subjectCode}>{item.code}</Text>
              <Text style={styles.subjectName}>{item.name}</Text>
              <Text style={styles.tasksSummary}>
                {tasks.length} tasks ({completedTasks} completed)
              </Text>
            </View>
            
            <Button
              mode="outlined"
              onPress={() => {
                setSelectedSubject(item);
                setShowAddTaskDialog(true);
              }}
              style={[styles.addTaskButton, { borderColor: item.color }]}
              textColor={item.color}
              compact
            >
              Add Task
            </Button>
          </View>
          
          {tasks.length > 0 && (
            <View style={styles.tasksContainer}>
              <Text style={styles.tasksTitle}>Research Tasks</Text>
              {tasks.map(task => renderTaskItem(task, item.code))}
            </View>
          )}
          
          {tasks.length === 0 && (
            <View style={styles.noTasksContainer}>
              <Text style={styles.noTasksText}>
                No research tasks yet. Add tasks to track your research progress!
              </Text>
            </View>
          )}
        </Card.Content>
      </Card>
    );
  };

  const totalTasks = Object.values(subjectTasks).reduce((sum, tasks) => sum + tasks.length, 0);
  const completedTasks = Object.values(subjectTasks).reduce((sum, tasks) => 
    sum + tasks.filter(task => task.completed).length, 0
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading research tasks...</Text>
      </View>
    );
  }

  return (
    <>
      <View style={styles.container}>
        <ScrollView style={styles.content}>
          <Text style={styles.title}>Research Projects</Text>
          <Text style={styles.subtitle}>
            Manage your research tasks by subject, {user?.username}! 🔬
          </Text>

          <Card style={styles.statsCard}>
            <Card.Content>
              <Text style={styles.cardTitle}>Research Progress</Text>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{subjects.length}</Text>
                  <Text style={styles.statLabel}>Subjects</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{totalTasks}</Text>
                  <Text style={styles.statLabel}>Total Tasks</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{completedTasks}</Text>
                  <Text style={styles.statLabel}>Completed</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%
                  </Text>
                  <Text style={styles.statLabel}>Progress</Text>
                </View>
              </View>
            </Card.Content>
          </Card>

          <View style={styles.subjectsSection}>
            <Text style={styles.sectionTitle}>Subject Research Folders</Text>
            <FlatList
              data={subjects}
              renderItem={renderSubjectCard}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          </View>

          <Card style={styles.infoCard}>
            <Card.Content>
              <Text style={styles.cardTitle}>🔬 Research Guidelines</Text>
              <Text style={styles.infoText}>
                Organize your research work by subject. Each subject has its own folder where you can track research tasks, literature reviews, data collection, and analysis work.
              </Text>
              
              <Text style={styles.tipsTitle}>Research Tips:</Text>
              <Text style={styles.tipText}>
                • Start with a comprehensive literature review{'\n'}
                • Define clear research questions and objectives{'\n'}
                • Plan your data collection methodology{'\n'}
                • Keep detailed notes and references{'\n'}
                • Set realistic timelines for each phase{'\n'}
                • Regular progress reviews and updates
              </Text>
            </Card.Content>
          </Card>
        </ScrollView>

        <Portal>
          <Dialog visible={showAddTaskDialog} onDismiss={() => setShowAddTaskDialog(false)}>
            <Dialog.Title>Add Research Task - {selectedSubject?.code}</Dialog.Title>
            <Dialog.Content>
              <TextInput
                label="Task Title"
                value={newTaskTitle}
                onChangeText={setNewTaskTitle}
                style={styles.dialogInput}
                mode="outlined"
                placeholder="e.g., Review literature on market structures"
              />
              <TextInput
                label="Description (Optional)"
                value={newTaskDescription}
                onChangeText={setNewTaskDescription}
                multiline
                numberOfLines={2}
                style={styles.dialogInput}
                mode="outlined"
              />
              <TextInput
                label="Task Type"
                value={newTaskType}
                onChangeText={setNewTaskType}
                style={styles.dialogInput}
                mode="outlined"
                placeholder="e.g., Literature Review, Data Collection"
              />
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setShowAddTaskDialog(false)}>Cancel</Button>
              <Button onPress={handleAddTask} mode="contained">Add Task</Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
      </View>
    </>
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
  subjectsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
    fontFamily: 'Oswald-Medium',
  },
  subjectCard: {
    marginBottom: 16,
    backgroundColor: colors.surface,
    borderLeftWidth: 4,
    ...commonStyles.shadow,
  },
  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  subjectInfo: {
    flex: 1,
    marginRight: 12,
  },
  subjectCode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 4,
    fontFamily: 'Oswald-Medium',
  },
  subjectName: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Regular',
  },
  tasksSummary: {
    fontSize: 12,
    color: colors.placeholder,
    fontFamily: 'Oswald-Regular',
  },
  addTaskButton: {
    backgroundColor: 'transparent',
  },
  tasksContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tasksTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
    fontFamily: 'Oswald-Medium',
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    paddingVertical: 4,
  },
  taskInfo: {
    flex: 1,
    marginLeft: 8,
    marginRight: 8,
  },
  taskTitle: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Regular',
  },
  completedTaskTitle: {
    textDecorationLine: 'line-through',
    color: colors.placeholder,
  },
  taskDescription: {
    fontSize: 12,
    color: colors.placeholder,
    marginBottom: 4,
    fontFamily: 'Oswald-Regular',
  },
  typeChip: {
    backgroundColor: 'transparent',
    alignSelf: 'flex-start',
  },
  noTasksContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  noTasksText: {
    fontSize: 14,
    color: colors.placeholder,
    textAlign: 'center',
    fontStyle: 'italic',
    fontFamily: 'Oswald-Regular',
  },
  infoCard: {
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  infoText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    marginBottom: 16,
    fontFamily: 'Oswald-Regular',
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
  dialogInput: {
    marginBottom: 12,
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

export default ResearchProjectsScreen;