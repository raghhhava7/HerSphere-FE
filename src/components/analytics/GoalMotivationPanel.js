import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { 
  Text, 
  Surface, 
  Card, 
  Button, 
  IconButton,
  Chip,
  Modal,
  Portal,
  Switch,
  TextInput
} from 'react-native-paper';
import { colors, commonStyles } from '../../utils/theme';

const GoalMotivationPanel = ({ 
  goals = [], 
  onSetReminder,
  onUpdateGoal,
  onCreateMotivationalNote,
  style = {}
}) => {
  const [motivationalQuotes] = useState([
    "The only impossible journey is the one you never begin.",
    "Success is the sum of small efforts repeated day in and day out.",
    "Don't watch the clock; do what it does. Keep going.",
    "The future depends on what you do today.",
    "Your limitation—it's only your imagination.",
    "Push yourself, because no one else is going to do it for you.",
    "Great things never come from comfort zones.",
    "Dream it. Wish it. Do it.",
    "Success doesn't just find you. You have to go out and get it.",
    "The harder you work for something, the greater you'll feel when you achieve it."
  ]);

  const [showReminderModal, setShowReminderModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [reminderSettings, setReminderSettings] = useState({
    enabled: false,
    frequency: 'daily',
    time: '09:00',
    message: ''
  });

  const [dailyMotivation, setDailyMotivation] = useState('');

  useEffect(() => {
    // Set daily motivational quote
    const today = new Date().getDate();
    const quoteIndex = today % motivationalQuotes.length;
    setDailyMotivation(motivationalQuotes[quoteIndex]);
  }, []);

  const getGoalStatus = (goal) => {
    const progress = goal.progress || 0;
    const streak = goal.streak || 0;
    const daysLeft = getDaysUntilDeadline(goal.deadline);

    if (goal.status === 'completed') {
      return { type: 'success', message: 'Goal completed! 🎉', color: colors.success };
    }
    
    if (daysLeft < 0) {
      return { type: 'overdue', message: 'Goal overdue', color: colors.error };
    }
    
    if (streak === 0) {
      return { type: 'inactive', message: 'Start your streak today!', color: colors.warning };
    }
    
    if (progress >= 0.9) {
      return { type: 'almost', message: 'Almost there! Keep going!', color: colors.success };
    }
    
    if (progress >= 0.5) {
      return { type: 'progress', message: 'Great progress!', color: colors.primary };
    }
    
    return { type: 'start', message: 'Let\'s get started!', color: colors.secondary };
  };

  const getDaysUntilDeadline = (deadline) => {
    if (!deadline) return Infinity;
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getMotivationalMessage = (goal) => {
    const status = getGoalStatus(goal);
    const progress = Math.round((goal.progress || 0) * 100);
    const streak = goal.streak || 0;

    const messages = {
      success: [
        `Congratulations on completing ${goal.title}! You're amazing! 🏆`,
        `${goal.title} achieved! Your dedication paid off! ⭐`,
      ],
      overdue: [
        `Don't give up on ${goal.title}! Every day is a new chance to succeed.`,
        `${goal.title} is waiting for you. Start fresh today! 💪`,
      ],
      inactive: [
        `Ready to restart ${goal.title}? Today is perfect for a fresh beginning! 🌟`,
        `Your ${goal.title} journey is waiting. Take the first step today! 🚀`,
      ],
      almost: [
        `You're ${progress}% done with ${goal.title}! The finish line is so close! 🏁`,
        `${goal.title} is almost yours! Don't stop now! 🔥`,
      ],
      progress: [
        `${progress}% complete on ${goal.title}! You're doing great! 📈`,
        `Keep up the momentum with ${goal.title}! ${streak} day streak! ⚡`,
      ],
      start: [
        `${goal.title} is your next adventure! Let's make it happen! 🎯`,
        `Time to focus on ${goal.title}! You've got this! 💫`,
      ]
    };

    const typeMessages = messages[status.type] || messages.start;
    return typeMessages[Math.floor(Math.random() * typeMessages.length)];
  };

  const getActionSuggestion = (goal) => {
    const status = getGoalStatus(goal);
    const progress = goal.progress || 0;

    switch (status.type) {
      case 'success':
        return { text: 'Set New Goal', action: 'new_goal', icon: 'target' };
      case 'overdue':
        return { text: 'Restart Goal', action: 'restart', icon: 'refresh' };
      case 'inactive':
        return { text: 'Start Today', action: 'start', icon: 'play' };
      case 'almost':
        return { text: 'Final Push', action: 'focus', icon: 'rocket-launch' };
      case 'progress':
        return { text: 'Keep Going', action: 'continue', icon: 'trending-up' };
      default:
        return { text: 'Get Started', action: 'begin', icon: 'play-circle' };
    }
  };

  const handleActionPress = (goal, action) => {
    switch (action) {
      case 'new_goal':
        // Navigate to goal creation
        break;
      case 'restart':
        Alert.alert(
          'Restart Goal',
          `Would you like to restart "${goal.title}" with a new deadline?`,
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Restart', onPress: () => restartGoal(goal) }
          ]
        );
        break;
      case 'start':
      case 'begin':
      case 'continue':
      case 'focus':
        // Show motivation and set reminder
        setSelectedGoal(goal);
        setShowReminderModal(true);
        break;
    }
  };

  const restartGoal = (goal) => {
    const newDeadline = new Date();
    newDeadline.setDate(newDeadline.getDate() + 30); // 30 days from now
    
    onUpdateGoal?.(goal.id, {
      ...goal,
      status: 'active',
      deadline: newDeadline.toISOString().split('T')[0],
      progress: 0,
      streak: 0
    });
  };

  const handleSetReminder = () => {
    if (selectedGoal && reminderSettings.enabled) {
      onSetReminder?.(selectedGoal.id, reminderSettings);
    }
    setShowReminderModal(false);
    setSelectedGoal(null);
  };

  const activeGoals = goals.filter(goal => goal.status === 'active');
  const needsAttention = activeGoals.filter(goal => {
    const status = getGoalStatus(goal);
    return ['overdue', 'inactive'].includes(status.type);
  });

  return (
    <Surface style={[styles.container, style]}>
      {/* Daily Motivation */}
      <Card style={styles.dailyMotivationCard}>
        <Card.Content style={styles.dailyMotivationContent}>
          <View style={styles.motivationHeader}>
            <Text style={styles.motivationIcon}>💫</Text>
            <Text variant="titleMedium" style={styles.motivationTitle}>
              Daily Motivation
            </Text>
          </View>
          <Text variant="bodyLarge" style={styles.motivationQuote}>
            "{dailyMotivation}"
          </Text>
        </Card.Content>
      </Card>

      {/* Goals Needing Attention */}
      {needsAttention.length > 0 && (
        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            🚨 Goals Needing Attention
          </Text>
          
          {needsAttention.map(goal => {
            const status = getGoalStatus(goal);
            const suggestion = getActionSuggestion(goal);
            
            return (
              <Card key={goal.id} style={styles.attentionCard}>
                <Card.Content style={styles.attentionContent}>
                  <View style={styles.attentionHeader}>
                    <View style={styles.goalInfo}>
                      <Text variant="titleMedium" style={styles.goalTitle}>
                        {goal.title}
                      </Text>
                      <Chip
                        style={[styles.statusChip, { backgroundColor: status.color }]}
                        textStyle={styles.statusChipText}
                        compact
                      >
                        {status.message}
                      </Chip>
                    </View>
                    
                    <IconButton
                      icon="bell-plus"
                      size={24}
                      onPress={() => {
                        setSelectedGoal(goal);
                        setShowReminderModal(true);
                      }}
                    />
                  </View>
                  
                  <Text variant="bodyMedium" style={styles.motivationalText}>
                    {getMotivationalMessage(goal)}
                  </Text>
                  
                  <Button
                    mode="contained"
                    onPress={() => handleActionPress(goal, suggestion.action)}
                    style={styles.actionButton}
                    icon={suggestion.icon}
                  >
                    {suggestion.text}
                  </Button>
                </Card.Content>
              </Card>
            );
          })}
        </View>
      )}

      {/* Active Goals Motivation */}
      <View style={styles.section}>
        <Text variant="titleLarge" style={styles.sectionTitle}>
          🎯 Keep Going Strong
        </Text>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.motivationCards}>
            {activeGoals.filter(goal => !needsAttention.includes(goal)).map(goal => {
              const status = getGoalStatus(goal);
              const suggestion = getActionSuggestion(goal);
              
              return (
                <Card key={goal.id} style={styles.motivationCard}>
                  <Card.Content style={styles.motivationCardContent}>
                    <Text variant="titleSmall" style={styles.cardGoalTitle}>
                      {goal.title}
                    </Text>
                    
                    <View style={styles.cardStats}>
                      <Text variant="bodySmall" style={styles.cardStat}>
                        {Math.round((goal.progress || 0) * 100)}% done
                      </Text>
                      {goal.streak > 0 && (
                        <Text variant="bodySmall" style={styles.cardStat}>
                          🔥 {goal.streak} days
                        </Text>
                      )}
                    </View>
                    
                    <Text variant="bodySmall" style={styles.cardMotivation}>
                      {getMotivationalMessage(goal)}
                    </Text>
                    
                    <Button
                      mode="outlined"
                      compact
                      onPress={() => handleActionPress(goal, suggestion.action)}
                      style={styles.cardButton}
                    >
                      {suggestion.text}
                    </Button>
                  </Card.Content>
                </Card>
              );
            })}
          </View>
        </ScrollView>
      </View>

      {/* Reminder Modal */}
      <Portal>
        <Modal
          visible={showReminderModal}
          onDismiss={() => setShowReminderModal(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Surface style={styles.reminderModal}>
            <Text variant="titleLarge" style={styles.modalTitle}>
              Set Reminder for {selectedGoal?.title}
            </Text>
            
            <View style={styles.reminderOption}>
              <Text variant="bodyMedium" style={styles.optionLabel}>
                Enable Reminders
              </Text>
              <Switch
                value={reminderSettings.enabled}
                onValueChange={(value) => 
                  setReminderSettings(prev => ({ ...prev, enabled: value }))
                }
              />
            </View>
            
            {reminderSettings.enabled && (
              <>
                <View style={styles.reminderOption}>
                  <Text variant="bodyMedium" style={styles.optionLabel}>
                    Frequency
                  </Text>
                  <View style={styles.frequencyButtons}>
                    {['daily', 'weekly'].map(freq => (
                      <Chip
                        key={freq}
                        selected={reminderSettings.frequency === freq}
                        onPress={() => 
                          setReminderSettings(prev => ({ ...prev, frequency: freq }))
                        }
                        style={styles.frequencyChip}
                      >
                        {freq.charAt(0).toUpperCase() + freq.slice(1)}
                      </Chip>
                    ))}
                  </View>
                </View>
                
                <TextInput
                  label="Custom Message (Optional)"
                  value={reminderSettings.message}
                  onChangeText={(text) => 
                    setReminderSettings(prev => ({ ...prev, message: text }))
                  }
                  style={styles.messageInput}
                  multiline
                  numberOfLines={3}
                />
              </>
            )}
            
            <View style={styles.modalActions}>
              <Button
                mode="outlined"
                onPress={() => setShowReminderModal(false)}
                style={styles.modalButton}
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={handleSetReminder}
                style={styles.modalButton}
              >
                Set Reminder
              </Button>
            </View>
          </Surface>
        </Modal>
      </Portal>
    </Surface>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  dailyMotivationCard: {
    marginBottom: 16,
    backgroundColor: colors.primary,
  },
  dailyMotivationContent: {
    padding: 20,
  },
  motivationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  motivationIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  motivationTitle: {
    color: colors.background,
    fontWeight: 'bold',
  },
  motivationQuote: {
    color: colors.background,
    fontStyle: 'italic',
    lineHeight: 24,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  attentionCard: {
    marginBottom: 12,
    backgroundColor: colors.background,
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
  },
  attentionContent: {
    padding: 16,
  },
  attentionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  goalInfo: {
    flex: 1,
  },
  goalTitle: {
    color: colors.text,
    fontWeight: '600',
    marginBottom: 8,
  },
  statusChip: {
    alignSelf: 'flex-start',
  },
  statusChipText: {
    color: colors.background,
    fontSize: 12,
    fontWeight: 'bold',
  },
  motivationalText: {
    color: colors.text,
    marginBottom: 16,
    lineHeight: 20,
  },
  actionButton: {
    backgroundColor: colors.primary,
  },
  motivationCards: {
    flexDirection: 'row',
    gap: 12,
  },
  motivationCard: {
    width: 200,
    backgroundColor: colors.background,
  },
  motivationCardContent: {
    padding: 16,
  },
  cardGoalTitle: {
    color: colors.text,
    fontWeight: '600',
    marginBottom: 8,
  },
  cardStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cardStat: {
    color: colors.placeholder,
  },
  cardMotivation: {
    color: colors.text,
    marginBottom: 12,
    lineHeight: 16,
  },
  cardButton: {
    borderColor: colors.primary,
  },
  modalContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  reminderModal: {
    width: '100%',
    maxWidth: 400,
    padding: 24,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  modalTitle: {
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  reminderOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  optionLabel: {
    color: colors.text,
    flex: 1,
  },
  frequencyButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  frequencyChip: {
    backgroundColor: colors.background,
  },
  messageInput: {
    marginBottom: 20,
    backgroundColor: colors.background,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
  },
});

export default GoalMotivationPanel;