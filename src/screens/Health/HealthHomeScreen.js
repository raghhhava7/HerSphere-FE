import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, Card } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { colors, commonStyles } from '../../utils/theme';
import { ROUTES } from '../../utils/constants';

const HealthHomeScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { showInfo } = useToast();

  const healthFeatures = [
    {
      title: 'Period Tracker',
      description: 'Track your menstrual cycle and symptoms',
      icon: '🩸',
      route: ROUTES.HEALTH.PERIOD_TRACKER,
    },
    {
      title: 'Water Tracking',
      description: 'Monitor your daily water intake',
      icon: '💧',
      route: ROUTES.HEALTH.WATER_TRACKING,
    },
    {
      title: 'Exercise Log',
      description: 'Record your physical activities and workouts',
      icon: '🏃‍♀️',
      route: 'ExerciseLog',
    },
    {
      title: 'Typing Practice',
      description: 'Improve your typing speed and accuracy',
      icon: '⌨️',
      route: ROUTES.HEALTH.TYPING_PRACTICE,
    },
    {
      title: 'Kriya Tracker',
      description: 'Track your meditation and breathing exercises',
      icon: '🧘‍♀️',
      route: 'KriyaTracker',
    },
    {
      title: 'Health Upload',
      description: 'Upload and manage your health documents',
      icon: '📋',
      route: 'HealthUpload',
    },
  ];

  const handleFeaturePress = (feature) => {
    if (feature.route && navigation.navigate) {
      try {
        navigation.navigate(feature.route);
      } catch (error) {
        showInfo(`${feature.title} feature coming soon! 🚧`);
      }
    } else {
      showInfo(`${feature.title} feature coming soon! 🚧`);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Health Dashboard</Text>
        <Text style={styles.subtitle}>
          Track and monitor your health metrics, {user?.username}!
        </Text>

        <View style={styles.featuresGrid}>
          {healthFeatures.map((feature, index) => (
            <Card key={index} style={styles.featureCard}>
              <Card.Content>
                <View style={styles.featureHeader}>
                  <Text style={styles.featureIcon}>{feature.icon}</Text>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                </View>
                <Text style={styles.featureDescription}>
                  {feature.description}
                </Text>
                <Button
                  mode="contained"
                  onPress={() => handleFeaturePress(feature)}
                  style={styles.featureButton}
                  compact
                  labelStyle={styles.buttonLabel}
                >
                  Open
                </Button>
              </Card.Content>
            </Card>
          ))}
        </View>

        <Card style={styles.statsCard}>
          <Card.Content>
            <Text style={styles.statsTitle}>Quick Stats</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>0</Text>
                <Text style={styles.statLabel}>Days Tracked</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>0%</Text>
                <Text style={styles.statLabel}>Goal Progress</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>0</Text>
                <Text style={styles.statLabel}>Health Entries</Text>
              </View>
            </View>
          </Card.Content>
        </Card>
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
  featuresGrid: {
    marginBottom: 24,
  },
  featureCard: {
    marginBottom: 16,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  featureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    fontFamily: 'Oswald-Medium',
  },
  featureDescription: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 12,
    fontFamily: 'Oswald-Regular',
  },
  featureButton: {
    alignSelf: 'center',
    marginTop: 8,
    paddingHorizontal: 8,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statsCard: {
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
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
    color: colors.primary,
    fontFamily: 'Oswald-Bold',
  },
  statLabel: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
    fontFamily: 'Oswald-Regular',
  },
});

export default HealthHomeScreen;