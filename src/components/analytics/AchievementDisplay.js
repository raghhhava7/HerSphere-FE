import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import { Text, Surface, Card, Button, IconButton, Modal, Portal } from 'react-native-paper';
import { colors, commonStyles } from '../../utils/theme';

const { width: screenWidth } = Dimensions.get('window');

const AchievementDisplay = ({ 
  achievement, 
  visible = false, 
  onDismiss = () => {},
  showAnimation = true 
}) => {
  const [scaleAnim] = useState(new Animated.Value(0));
  const [rotateAnim] = useState(new Animated.Value(0));
  const [confettiAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    if (visible && showAnimation) {
      // Start celebration animation
      Animated.sequence([
        // Scale in the achievement card
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
        // Rotate the badge
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]).start();

      // Confetti animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(confettiAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(confettiAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
        { iterations: 3 }
      ).start();
    } else {
      scaleAnim.setValue(visible ? 1 : 0);
      rotateAnim.setValue(0);
      confettiAnim.setValue(0);
    }
  }, [visible, showAnimation]);

  const getAchievementIcon = (type) => {
    const icons = {
      milestone: '🏆',
      streak: '🔥',
      goal_completed: '🎯',
      perfect_week: '⭐',
      improvement: '📈',
      consistency: '💪',
      dedication: '🎖️',
      breakthrough: '💎',
      mastery: '👑',
      champion: '🥇'
    };
    return icons[type] || '🏆';
  };

  const getAchievementColor = (level) => {
    switch (level) {
      case 'bronze':
        return '#CD7F32';
      case 'silver':
        return '#C0C0C0';
      case 'gold':
        return '#FFD700';
      case 'platinum':
        return '#E5E4E2';
      case 'diamond':
        return '#B9F2FF';
      default:
        return colors.primary;
    }
  };

  const getBadgeStyle = (level) => {
    const baseStyle = {
      width: 80,
      height: 80,
      borderRadius: 40,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    };

    switch (level) {
      case 'gold':
      case 'platinum':
      case 'diamond':
        return {
          ...baseStyle,
          backgroundColor: getAchievementColor(level),
          shadowColor: getAchievementColor(level),
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.6,
          shadowRadius: 8,
          elevation: 8,
        };
      default:
        return {
          ...baseStyle,
          backgroundColor: getAchievementColor(level),
        };
    }
  };

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const confettiTranslateY = confettiAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -50],
  });

  const confettiOpacity = confettiAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1, 0],
  });

  if (!achievement) return null;

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={styles.modalContainer}
      >
        <Animated.View
          style={[
            styles.achievementContainer,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Surface style={styles.achievementCard}>
            {/* Confetti Effect */}
            {showAnimation && (
              <View style={styles.confettiContainer}>
                {[...Array(8)].map((_, index) => (
                  <Animated.View
                    key={index}
                    style={[
                      styles.confetti,
                      {
                        left: (index * screenWidth) / 8,
                        transform: [
                          { translateY: confettiTranslateY },
                          { rotate: `${index * 45}deg` },
                        ],
                        opacity: confettiOpacity,
                      },
                    ]}
                  />
                ))}
              </View>
            )}

            {/* Close Button */}
            <IconButton
              icon="close"
              size={20}
              onPress={onDismiss}
              style={styles.closeButton}
            />

            {/* Achievement Badge */}
            <View style={styles.badgeContainer}>
              <Animated.View
                style={[
                  getBadgeStyle(achievement.level),
                  showAnimation && {
                    transform: [{ rotate: rotateInterpolate }],
                  },
                ]}
              >
                <Text style={styles.badgeIcon}>
                  {getAchievementIcon(achievement.type)}
                </Text>
              </Animated.View>
            </View>

            {/* Achievement Details */}
            <View style={styles.detailsContainer}>
              <Text variant="headlineSmall" style={styles.achievementTitle}>
                {achievement.title}
              </Text>
              
              <Text variant="titleSmall" style={styles.achievementLevel}>
                {achievement.level?.toUpperCase()} ACHIEVEMENT
              </Text>
              
              <Text variant="bodyMedium" style={styles.achievementDescription}>
                {achievement.description}
              </Text>

              {achievement.reward && (
                <View style={styles.rewardContainer}>
                  <Text variant="bodySmall" style={styles.rewardLabel}>
                    Reward Unlocked:
                  </Text>
                  <Text variant="bodyMedium" style={styles.rewardText}>
                    {achievement.reward}
                  </Text>
                </View>
              )}

              {achievement.points && (
                <View style={styles.pointsContainer}>
                  <Text variant="titleMedium" style={styles.pointsText}>
                    +{achievement.points} XP
                  </Text>
                </View>
              )}
            </View>

            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
              <Button
                mode="contained"
                onPress={onDismiss}
                style={[styles.actionButton, { backgroundColor: colors.primary }]}
                labelStyle={styles.actionButtonLabel}
              >
                Awesome!
              </Button>
              
              {achievement.shareable && (
                <Button
                  mode="outlined"
                  onPress={() => {
                    // Handle sharing achievement
                    console.log('Share achievement:', achievement.id);
                  }}
                  style={[styles.actionButton, styles.shareButton]}
                  labelStyle={styles.shareButtonLabel}
                >
                  Share
                </Button>
              )}
            </View>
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
  achievementContainer: {
    width: '100%',
    maxWidth: 350,
  },
  achievementCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    ...commonStyles.shadow,
    elevation: 10,
  },
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
    zIndex: 1,
  },
  confetti: {
    position: 'absolute',
    width: 8,
    height: 8,
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  closeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 2,
  },
  badgeContainer: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  badgeIcon: {
    fontSize: 40,
  },
  detailsContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  achievementTitle: {
    color: colors.text,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  achievementLevel: {
    color: colors.primary,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  achievementDescription: {
    color: colors.text,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  rewardContainer: {
    backgroundColor: colors.primaryContainer,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  rewardLabel: {
    color: colors.primary,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  rewardText: {
    color: colors.text,
    textAlign: 'center',
  },
  pointsContainer: {
    backgroundColor: colors.secondaryContainer,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  pointsText: {
    color: colors.secondary,
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  actionButton: {
    flex: 1,
    borderRadius: 12,
  },
  actionButtonLabel: {
    color: colors.background,
    fontWeight: 'bold',
  },
  shareButton: {
    borderColor: colors.primary,
  },
  shareButtonLabel: {
    color: colors.primary,
    fontWeight: 'bold',
  },
});

export default AchievementDisplay;