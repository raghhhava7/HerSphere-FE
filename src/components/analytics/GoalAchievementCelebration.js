import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import { 
  Text, 
  Surface, 
  Button, 
  Modal, 
  Portal,
  Card,
  IconButton
} from 'react-native-paper';
import { colors, commonStyles } from '../../utils/theme';

const { width: screenWidth } = Dimensions.get('window');

const GoalAchievementCelebration = ({ 
  visible, 
  onDismiss, 
  achievedGoal,
  onShareAchievement,
  onSetNewGoal 
}) => {
  const [confettiAnimation] = useState(new Animated.Value(0));
  const [scaleAnimation] = useState(new Animated.Value(0));
  const [fadeAnimation] = useState(new Animated.Value(0));

  useEffect(() => {
    if (visible && achievedGoal) {
      // Start celebration animations
      Animated.sequence([
        Animated.parallel([
          Animated.spring(scaleAnimation, {
            toValue: 1,
            tension: 50,
            friction: 8,
            useNativeDriver: true,
          }),
          Animated.timing(fadeAnimation, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(confettiAnimation, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Reset animations
      scaleAnimation.setValue(0);
      fadeAnimation.setValue(0);
      confettiAnimation.setValue(0);
    }
  }, [visible, achievedGoal]);

  const getAchievementIcon = (type) => {
    switch (type) {
      case 'health':
        return '💪';
      case 'education':
        return '🎓';
      case 'personal':
        return '🌟';
      default:
        return '🏆';
    }
  };

  const getAchievementMessage = (goal) => {
    const messages = [
      `Incredible! You've achieved your ${goal.title} goal!`,
      `Congratulations! Your dedication to ${goal.title} has paid off!`,
      `Amazing work! You've successfully completed ${goal.title}!`,
      `Outstanding! Your ${goal.title} goal is now complete!`,
      `Fantastic achievement! You've mastered ${goal.title}!`
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  };

  const getMotivationalQuote = (type) => {
    const quotes = {
      health: [
        "Your body can do it. It's your mind you need to convince.",
        "Health is not about the weight you lose, but about the life you gain.",
        "Take care of your body. It's the only place you have to live."
      ],
      education: [
        "Education is the most powerful weapon you can use to change the world.",
        "The beautiful thing about learning is that no one can take it away from you.",
        "Success is the sum of small efforts repeated day in and day out."
      ],
      personal: [
        "The only impossible journey is the one you never begin.",
        "Success is not final, failure is not fatal: it is the courage to continue that counts.",
        "Believe you can and you're halfway there."
      ]
    };
    
    const typeQuotes = quotes[type] || quotes.personal;
    return typeQuotes[Math.floor(Math.random() * typeQuotes.length)];
  };

  if (!achievedGoal) return null;

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={styles.modalContainer}
      >
        <Animated.View 
          style={[
            styles.celebrationContainer,
            {
              transform: [{ scale: scaleAnimation }],
              opacity: fadeAnimation,
            }
          ]}
        >
          {/* Confetti Effect */}
          <Animated.View 
            style={[
              styles.confettiContainer,
              {
                opacity: confettiAnimation,
                transform: [{
                  translateY: confettiAnimation.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-50, 0],
                  })
                }]
              }
            ]}
          >
            <Text style={styles.confetti}>🎉 🎊 ✨ 🌟 🎉 🎊 ✨ 🌟</Text>
          </Animated.View>

          <Surface style={styles.achievementCard}>
            <Card.Content style={styles.cardContent}>
              {/* Close Button */}
              <IconButton
                icon="close"
                size={24}
                style={styles.closeButton}
                onPress={onDismiss}
              />

              {/* Achievement Icon */}
              <View style={styles.iconContainer}>
                <Text style={styles.achievementIcon}>
                  {getAchievementIcon(achievedGoal.type)}
                </Text>
                <Text style={styles.trophyIcon}>🏆</Text>
              </View>

              {/* Achievement Title */}
              <Text variant="headlineMedium" style={styles.achievementTitle}>
                Goal Achieved!
              </Text>

              {/* Achievement Message */}
              <Text variant="bodyLarge" style={styles.achievementMessage}>
                {getAchievementMessage(achievedGoal)}
              </Text>

              {/* Achievement Stats */}
              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <Text variant="headlineSmall" style={styles.statValue}>
                    {Math.round(achievedGoal.progress * 100)}%
                  </Text>
                  <Text variant="bodySmall" style={styles.statLabel}>
                    Completed
                  </Text>
                </View>
                
                {achievedGoal.streak > 0 && (
                  <View style={styles.statItem}>
                    <Text variant="headlineSmall" style={styles.statValue}>
                      {achievedGoal.streak}
                    </Text>
                    <Text variant="bodySmall" style={styles.statLabel}>
                      Day Streak
                    </Text>
                  </View>
                )}
                
                <View style={styles.statItem}>
                  <Text variant="headlineSmall" style={styles.statValue}>
                    {achievedGoal.achievedValue || achievedGoal.current}
                  </Text>
                  <Text variant="bodySmall" style={styles.statLabel}>
                    Final Value
                  </Text>
                </View>
              </View>

              {/* Motivational Quote */}
              <View style={styles.quoteContainer}>
                <Text variant="bodyMedium" style={styles.quote}>
                  "{getMotivationalQuote(achievedGoal.type)}"
                </Text>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                <Button
                  mode="outlined"
                  onPress={onShareAchievement}
                  style={styles.actionButton}
                  icon="share"
                >
                  Share
                </Button>
                
                <Button
                  mode="contained"
                  onPress={onSetNewGoal}
                  style={[styles.actionButton, styles.primaryButton]}
                  icon="target"
                >
                  Set New Goal
                </Button>
              </View>
            </Card.Content>
          </Surface>
        </Animated.View>
      </Modal>
    </Portal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 20,
  },
  celebrationContainer: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  confettiContainer: {
    position: 'absolute',
    top: -30,
    left: 0,
    right: 0,
    zIndex: 1,
  },
  confetti: {
    fontSize: 24,
    textAlign: 'center',
    letterSpacing: 8,
  },
  achievementCard: {
    width: '100%',
    borderRadius: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  cardContent: {
    padding: 24,
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 2,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  achievementIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  trophyIcon: {
    fontSize: 32,
    position: 'absolute',
    top: -8,
    right: -16,
  },
  achievementTitle: {
    color: colors.primary,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  achievementMessage: {
    color: colors.text,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 24,
    paddingVertical: 16,
    backgroundColor: colors.background,
    borderRadius: 12,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    color: colors.primary,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    color: colors.placeholder,
    textAlign: 'center',
  },
  quoteContainer: {
    backgroundColor: colors.background,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  quote: {
    color: colors.text,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  actionButton: {
    flex: 1,
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
});

export default GoalAchievementCelebration;