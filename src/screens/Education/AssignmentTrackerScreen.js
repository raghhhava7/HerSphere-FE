import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, ActivityIndicator } from 'react-native';
import { Button, Card, TextInput, Checkbox, FAB, Dialog, Portal, Chip } from 'react-native-paper';
import { Calendar } from 'react-native-calendars';
import axios from 'axios';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { colors, commonStyles } from '../../utils/theme';
import { API } from '../../utils/constants';

const AssignmentTrackerScreen = () => {
  const { user, token } = useAuth();
  const { showSuccess, showError } = useToast();
  
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newAssignmentTitle, setNewAssignmentTitle] = useState('');
  const [newAssignmentDescription, setNewAssignmentDescription] = useState('');
  const [newAssignmentDeadline, setNewAssignmentDeadline] = useState('');
  const [newAssignmentSubject, setNewAssignmentSubject] = useState('');

  // Load assignments from database when component mounts
  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API.BASE_URL}/education/assignments`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      setAssignments(response.data.assignments || []);
    } catch (error) {
      console.error('Error loading assignments:', error);
      showError('Failed to load assignments');
      setAssignments([]);
    } finally {
      setLoading(false);
    }
  };

  const subjects = ['ECO525', 'ECO526', 'ECO527', 'GEN530', 'MGN500M', 'QTT502'];

  const handleAddAssignment = async () => {
    if (!newAssignmentTitle.trim() || !newAssignmentDeadline.trim()) {
      showError('Please enter assignment title and deadline');
      return;
    }

    try {
      const response = await axios.post(
        `${API.BASE_URL}/education/assignment`,
        {
          title: newAssignmentTitle.trim(),
          description: newAssignmentDescription.trim(),
          deadline: newAssignmentDeadline.trim(),
          subject: newAssignmentSubject || 'General',
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      // Add the new assignment to the state
      setAssignments(prevAssignments => [...prevAssignments, response.data.assignment]);
      
      // Reset form
      setNewAssignmentTitle('');
      setNewAssignmentDescription('');
      setNewAssignmentDeadline('');
      setNewAssignmentSubject('');
      setShowAddDialog(false);
      
      showSuccess(`Assignment "${response.data.assignment.title}" added successfully! 📚`);
    } catch (error) {
      console.error('Error adding assignment:', error);
      showError('Failed to add assignment');
    }
  };

  const toggleAssignmentCompletion = async (assignmentId) => {
    try {
      const assignment = assignments.find(a => a.id === assignmentId);
      if (!assignment) return;
      
      const updatedCompleted = !assignment.completed;
      
      // Update in backend
      await axios.put(
        `${API.BASE_URL}/education/assignment/${assignmentId}`,
        {
          title: assignment.title,
          description: assignment.description,
          deadline: assignment.deadline,
          subject: assignment.subject,
          completed: updatedCompleted,
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Update in state
      setAssignments(prevAssignments =>
        prevAssignments.map(a =>
          a.id === assignmentId
            ? { ...a, completed: updatedCompleted }
            : a
        )
      );

      if (updatedCompleted) {
        showSuccess(`Great job! "${assignment.title}" completed! 🎉`);
      }
    } catch (error) {
      console.error('Error updating assignment:', error);
      showError('Failed to update assignment');
    }
  };

  const deleteAssignment = async (assignmentId) => {
    try {
      await axios.delete(
        `${API.BASE_URL}/education/assignment/${assignmentId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Remove from state
      setAssignments(prevAssignments => prevAssignments.filter(assignment => assignment.id !== assignmentId));
      showSuccess('Assignment deleted successfully');
    } catch (error) {
      console.error('Error deleting assignment:', error);
      showError('Failed to delete assignment');
    }
  };

  const getSubjectColor = (subject) => {
    const colors = {
      'ECO525': '#2E7D32',
      'ECO526': '#1976D2',
      'ECO527': '#7B1FA2',
      'GEN530': '#F57C00',
      'MGN500M': '#D32F2F',
      'QTT502': '#388E3C',
      'General': '#757575'
    };
    return colors[subject] || colors.General;
  };

  const getDeadlineStatus = (deadline) => {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    const diffTime = deadlineDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { status: 'overdue', color: '#F44336', text: 'Overdue' };
    if (diffDays === 0) return { status: 'today', color: '#FF9800', text: 'Due Today' };
    if (diffDays <= 3) return { status: 'urgent', color: '#FF5722', text: `${diffDays} days left` };
    if (diffDays <= 7) return { status: 'soon', color: '#FFC107', text: `${diffDays} days left` };
    return { status: 'normal', color: '#4CAF50', text: `${diffDays} days left` };
  };

  const completedAssignments = assignments.filter(assignment => assignment.completed).length;
  const overdueAssignments = assignments.filter(assignment => {
    const deadlineDate = new Date(assignment.deadline);
    const today = new Date();
    return deadlineDate < today && !assignment.completed;
  }).length;

  const renderAssignmentCard = ({ item }) => {
    const deadlineInfo = getDeadlineStatus(item.deadline);
    
    return (
      <Card style={styles.assignmentCard}>
        <Card.Content>
          <View style={styles.assignmentHeader}>
            <Checkbox
              status={item.completed ? 'checked' : 'unchecked'}
              onPress={() => toggleAssignmentCompletion(item.id)}
              color={colors.primary}
            />
            <View style={styles.assignmentInfo}>
              <Text style={[
                styles.assignmentTitle,
                item.completed && styles.completedAssignmentTitle
              ]}>
                {item.title}
              </Text>
              {item.description && (
                <Text style={styles.assignmentDescription}>
                  {item.description}
                </Text>
              )}
              <View style={styles.assignmentMeta}>
                <Chip 
                  mode="outlined" 
                  style={[styles.subjectChip, { borderColor: getSubjectColor(item.subject) }]}
                  textStyle={{ color: getSubjectColor(item.subject) }}
                >
                  {item.subject}
                </Chip>
                <Chip 
                  mode="flat" 
                  style={[styles.deadlineChip, { backgroundColor: deadlineInfo.color }]}
                  textStyle={{ color: 'white' }}
                >
                  {deadlineInfo.text}
                </Chip>
              </View>
              <Text style={styles.assignmentDate}>
                Deadline: {new Date(item.deadline).toLocaleDateString()}
              </Text>
            </View>
            <Button
              mode="text"
              onPress={() => deleteAssignment(item.id)}
              textColor={colors.error}
              compact
            >
              Delete
            </Button>
          </View>
        </Card.Content>
      </Card>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading assignments...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <Text style={styles.title}>Assignment Tracker</Text>
        <Text style={styles.subtitle}>
          Track your assignments and deadlines, {user?.username}! 📚
        </Text>

        <Card style={styles.statsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Assignment Summary</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{assignments.length}</Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{completedAssignments}</Text>
                <Text style={styles.statLabel}>Completed</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{assignments.length - completedAssignments}</Text>
                <Text style={styles.statLabel}>Pending</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: '#F44336' }]}>{overdueAssignments}</Text>
                <Text style={styles.statLabel}>Overdue</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <View style={styles.assignmentsSection}>
          <Text style={styles.sectionTitle}>Your Assignments</Text>
          {assignments.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Card.Content>
                <Text style={styles.emptyText}>
                  No assignments yet. Add your first assignment to get started! 📝
                </Text>
              </Card.Content>
            </Card>
          ) : (
            <FlatList
              data={assignments.sort((a, b) => new Date(a.deadline) - new Date(b.deadline))}
              renderItem={renderAssignmentCard}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>

        <Card style={styles.tipsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>📋 Assignment Tips</Text>
            <Text style={styles.tipText}>
              • Break large assignments into smaller tasks{'\n'}
              • Set reminders for upcoming deadlines{'\n'}
              • Start working on assignments early{'\n'}
              • Keep track of submission requirements{'\n'}
              • Review completed assignments for feedback
            </Text>
          </Card.Content>
        </Card>
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setShowAddDialog(true)}
        label="Add Assignment"
      />

      <Portal>
        <Dialog visible={showAddDialog} onDismiss={() => setShowAddDialog(false)}>
          <Dialog.Title>Add New Assignment</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Assignment Title"
              value={newAssignmentTitle}
              onChangeText={setNewAssignmentTitle}
              style={styles.dialogInput}
              mode="outlined"
              placeholder="e.g., Research Paper, Problem Set"
            />
            <TextInput
              label="Description (Optional)"
              value={newAssignmentDescription}
              onChangeText={setNewAssignmentDescription}
              multiline
              numberOfLines={2}
              style={styles.dialogInput}
              mode="outlined"
            />
            <TextInput
              label="Subject"
              value={newAssignmentSubject}
              onChangeText={setNewAssignmentSubject}
              style={styles.dialogInput}
              mode="outlined"
              placeholder="e.g., ECO525, GEN530"
            />
            <TextInput
              label="Deadline (YYYY-MM-DD)"
              value={newAssignmentDeadline}
              onChangeText={setNewAssignmentDeadline}
              style={styles.dialogInput}
              mode="outlined"
              placeholder="2025-01-30"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onPress={handleAddAssignment} mode="contained">Add Assignment</Button>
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
  assignmentsSection: {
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
  assignmentCard: {
    marginBottom: 12,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  assignmentHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  assignmentInfo: {
    flex: 1,
    marginLeft: 8,
    marginRight: 8,
  },
  assignmentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Medium',
  },
  completedAssignmentTitle: {
    textDecorationLine: 'line-through',
    color: colors.placeholder,
  },
  assignmentDescription: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 8,
    fontFamily: 'Oswald-Regular',
  },
  assignmentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  subjectChip: {
    backgroundColor: 'transparent',
  },
  deadlineChip: {
    backgroundColor: colors.primary,
  },
  assignmentDate: {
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

export default AssignmentTrackerScreen;