import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';
import { Button, Card, TextInput, Checkbox, FAB, Dialog, Portal, Chip, ProgressBar, ActivityIndicator } from 'react-native-paper';
import axios from 'axios';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { colors, commonStyles } from '../../utils/theme';
import { API } from '../../utils/constants';

const NPTELCoursesScreen = () => {
  const { user, token } = useAuth();
  const { showSuccess, showError } = useToast();
  
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showAddTaskDialog, setShowAddTaskDialog] = useState(false);
  const [showAddCourseDialog, setShowAddCourseDialog] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseInstructor, setNewCourseInstructor] = useState('');
  const [newCourseDuration, setNewCourseDuration] = useState('');

  // Load courses from database when component mounts
  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API.BASE_URL}/education/nptel/courses`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      setCourses(response.data.courses || []);
    } catch (error) {
      console.error('Error loading courses:', error);
      showError('Failed to load courses');
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async () => {
    if (!newTaskTitle.trim() || !selectedCourse) {
      showError('Please enter a task title');
      return;
    }

    try {
      const response = await axios.post(
        `${API.BASE_URL}/education/nptel/course/${selectedCourse.id}/task`,
        {
          title: newTaskTitle.trim(),
          description: newTaskDescription.trim(),
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      // Update the course with the new task
      setCourses(prevCourses =>
        prevCourses.map(course =>
          course.id === selectedCourse.id
            ? { ...course, tasks: [...(course.tasks || []), response.data.task] }
            : course
        )
      );

      setNewTaskTitle('');
      setNewTaskDescription('');
      setShowAddTaskDialog(false);
      
      showSuccess(`Task "${response.data.task.title}" added to ${selectedCourse.title}! 📚`);
    } catch (error) {
      console.error('Error adding task:', error);
      showError('Failed to add task');
    }
  };

  const toggleTaskCompletion = async (courseId, taskId) => {
    try {
      const course = courses.find(c => c.id === courseId);
      const task = course.tasks.find(t => t.id === taskId);
      if (!course || !task) return;
      
      const updatedCompleted = !task.completed;
      
      // Update in backend
      await axios.put(
        `${API.BASE_URL}/education/nptel/course/${courseId}/task/${taskId}`,
        {
          title: task.title,
          description: task.description,
          completed: updatedCompleted,
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Update in state
      setCourses(prevCourses =>
        prevCourses.map(c =>
          c.id === courseId
            ? {
                ...c,
                tasks: c.tasks.map(t =>
                  t.id === taskId
                    ? { ...t, completed: updatedCompleted }
                    : t
                )
              }
            : c
        )
      );

      if (updatedCompleted) {
        showSuccess(`Task "${task.title}" completed! 🎉`);
        
        // Update course progress
        const completedTasks = course.tasks.filter(t => t.completed).length + 1;
        const totalTasks = course.tasks.length;
        const newProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
        
        setCourses(prevCourses =>
          prevCourses.map(c =>
            c.id === courseId
              ? { ...c, progress: Math.round(newProgress) }
              : c
          )
        );
      }
    } catch (error) {
      console.error('Error updating task:', error);
      showError('Failed to update task');
    }
  };

  const deleteTask = async (courseId, taskId) => {
    try {
      await axios.delete(
        `${API.BASE_URL}/education/nptel/course/${courseId}/task/${taskId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Remove from state
      setCourses(prevCourses =>
        prevCourses.map(course =>
          course.id === courseId
            ? {
                ...course,
                tasks: course.tasks.filter(task => task.id !== taskId)
              }
            : course
        )
      );
      showSuccess('Task deleted successfully');
    } catch (error) {
      console.error('Error deleting task:', error);
      showError('Failed to delete task');
    }
  };

  const handleAddCourse = async () => {
    if (!newCourseTitle.trim() || !newCourseInstructor.trim()) {
      showError('Please enter course title and instructor');
      return;
    }

    try {
      const response = await axios.post(
        `${API.BASE_URL}/education/nptel/course`,
        {
          title: newCourseTitle.trim(),
          instructor: newCourseInstructor.trim(),
          duration: newCourseDuration.trim() || '8 weeks',
          category: 'General',
          description: '',
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      // Add the new course to the state
      setCourses(prevCourses => [...prevCourses, response.data.course]);
      
      // Clear form
      setNewCourseTitle('');
      setNewCourseInstructor('');
      setNewCourseDuration('');
      setShowAddCourseDialog(false);
      
      showSuccess(`Course "${response.data.course.title}" added successfully! 🎓`);
    } catch (error) {
      console.error('Error adding course:', error);
      showError('Failed to add course');
    }
  };

  const deleteCourse = async (courseId) => {
    try {
      await axios.delete(
        `${API.BASE_URL}/education/nptel/course/${courseId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Remove from state
      setCourses(prevCourses => prevCourses.filter(course => course.id !== courseId));
      showSuccess('Course deleted successfully');
    } catch (error) {
      console.error('Error deleting course:', error);
      showError('Failed to delete course');
    }
  };

  const enrollInCourse = (courseId) => {
    setCourses(prevCourses =>
      prevCourses.map(course =>
        course.id === courseId
          ? { ...course, enrolled: true }
          : course
      )
    );
    
    const course = courses.find(c => c.id === courseId);
    showSuccess(`Enrolled in "${course.title}" successfully! 🎓`);
  };

  const renderTaskItem = (task, courseId) => (
    <View key={task.id} style={styles.taskItem}>
      <Checkbox
        status={task.completed ? 'checked' : 'unchecked'}
        onPress={() => toggleTaskCompletion(courseId, task.id)}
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
      </View>
      <Button
        mode="text"
        onPress={() => deleteTask(courseId, task.id)}
        textColor={colors.error}
        compact
      >
        Delete
      </Button>
    </View>
  );

  const renderCourseCard = ({ item }) => {
    const courseTasks = item.tasks || [];
    const courseProgress = item.progress || 0;
    
    return (
      <Card style={styles.courseCard}>
        <Card.Content>
          <View style={styles.courseHeader}>
            <View style={styles.courseInfo}>
              <Text style={styles.courseTitle}>{item.title}</Text>
              <Text style={styles.courseInstructor}>by {item.instructor}</Text>
              <Text style={styles.courseDuration}>{item.duration || '8 weeks'}</Text>
              
              <View style={styles.progressContainer}>
                <Text style={styles.progressLabel}>Progress: {courseProgress}%</Text>
                <ProgressBar 
                  progress={courseProgress / 100} 
                  color={colors.primary}
                  style={styles.progressBar}
                />
              </View>
            </View>
            
            <View style={styles.courseActions}>
              <Button
                mode="outlined"
                onPress={() => {
                  setSelectedCourse(item);
                  setShowAddTaskDialog(true);
                }}
                style={styles.addTaskButton}
                compact
              >
                Add Task
              </Button>
              <Button
                mode="text"
                onPress={() => deleteCourse(item.id)}
                textColor={colors.error}
                compact
              >
                Delete
              </Button>
            </View>
          </View>
          
          {courseTasks.length > 0 && (
            <View style={styles.tasksContainer}>
              <Text style={styles.tasksTitle}>Course Tasks ({courseTasks.length})</Text>
              {courseTasks.map(task => renderTaskItem(task, item.id))}
            </View>
          )}
          
          {courseTasks.length === 0 && (
            <View style={styles.noTasksContainer}>
              <Text style={styles.noTasksText}>
                No tasks yet. Add tasks to track your progress!
              </Text>
            </View>
          )}
        </Card.Content>
      </Card>
    );
  };

  const enrolledCourses = courses.length; // All courses are considered enrolled since user added them
  const totalTasks = courses.reduce((sum, course) => sum + (course.tasks || []).length, 0);
  const completedTasks = courses.reduce((sum, course) => 
    sum + (course.tasks || []).filter(task => task.completed).length, 0
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading courses...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <Text style={styles.title}>NPTEL Courses</Text>
        <Text style={styles.subtitle}>
          Manage your NPTEL course progress, {user?.username}! 🎓
        </Text>

        <Card style={styles.statsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Course Statistics</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{enrolledCourses}</Text>
                <Text style={styles.statLabel}>Enrolled</Text>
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

        <View style={styles.coursesSection}>
          <Text style={styles.sectionTitle}>Your Courses</Text>
          {courses.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Card.Content>
                <Text style={styles.emptyText}>
                  No courses added yet. Add your first NPTEL course to get started! 🎓
                </Text>
              </Card.Content>
            </Card>
          ) : (
            <FlatList
              data={courses}
              renderItem={renderCourseCard}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>

        <Card style={styles.infoCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>📚 About NPTEL</Text>
            <Text style={styles.infoText}>
              NPTEL (National Programme on Technology Enhanced Learning) offers online courses in engineering, science, and humanities. Track your course progress and manage tasks here.
            </Text>
            
            <Text style={styles.tipsTitle}>Study Tips:</Text>
            <Text style={styles.tipText}>
              • Set weekly learning goals{'\n'}
              • Take notes during video lectures{'\n'}
              • Complete assignments on time{'\n'}
              • Participate in discussion forums{'\n'}
              • Review concepts regularly
            </Text>
          </Card.Content>
        </Card>
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setShowAddCourseDialog(true)}
        label="Add Course"
      />

      <Portal>
        <Dialog visible={showAddCourseDialog} onDismiss={() => setShowAddCourseDialog(false)}>
          <Dialog.Title>Add New NPTEL Course</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Course Title"
              value={newCourseTitle}
              onChangeText={setNewCourseTitle}
              style={styles.dialogInput}
              mode="outlined"
              placeholder="e.g., Introduction to Machine Learning"
            />
            <TextInput
              label="Instructor Name"
              value={newCourseInstructor}
              onChangeText={setNewCourseInstructor}
              style={styles.dialogInput}
              mode="outlined"
              placeholder="e.g., Prof. John Doe"
            />
            <TextInput
              label="Duration (Optional)"
              value={newCourseDuration}
              onChangeText={setNewCourseDuration}
              style={styles.dialogInput}
              mode="outlined"
              placeholder="e.g., 12 weeks"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowAddCourseDialog(false)}>Cancel</Button>
            <Button onPress={handleAddCourse} mode="contained">Add Course</Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog visible={showAddTaskDialog} onDismiss={() => setShowAddTaskDialog(false)}>
          <Dialog.Title>Add Task to {selectedCourse?.title}</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Task Title"
              value={newTaskTitle}
              onChangeText={setNewTaskTitle}
              style={styles.dialogInput}
              mode="outlined"
              placeholder="e.g., Watch Lecture 5, Complete Assignment 2"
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
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowAddTaskDialog(false)}>Cancel</Button>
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
  coursesSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
    fontFamily: 'Oswald-Medium',
  },
  courseCard: {
    marginBottom: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  courseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  courseInfo: {
    flex: 1,
    marginRight: 12,
  },
  courseTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Medium',
  },
  courseInstructor: {
    fontSize: 14,
    color: colors.placeholder,
    marginBottom: 2,
    fontFamily: 'Oswald-Regular',
  },
  courseDuration: {
    fontSize: 12,
    color: colors.placeholder,
    marginBottom: 8,
    fontFamily: 'Oswald-Regular',
  },
  progressContainer: {
    marginTop: 8,
  },
  progressLabel: {
    fontSize: 12,
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Regular',
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
  },
  courseActions: {
    alignItems: 'flex-end',
  },
  enrollmentChip: {
    marginBottom: 8,
    backgroundColor: 'transparent',
  },
  enrollButton: {
    backgroundColor: colors.primary,
  },
  addTaskButton: {
    borderColor: colors.primary,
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
    marginBottom: 8,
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
    fontFamily: 'Oswald-Regular',
  },
  completedTaskTitle: {
    textDecorationLine: 'line-through',
    color: colors.placeholder,
  },
  taskDescription: {
    fontSize: 12,
    color: colors.placeholder,
    marginTop: 2,
    fontFamily: 'Oswald-Regular',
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
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary,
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

export default NPTELCoursesScreen;