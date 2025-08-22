import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, Card, ProgressBar } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { colors, commonStyles } from '../../utils/theme';
import { ROUTES } from '../../utils/constants';

const EducationHomeScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { showInfo } = useToast();

  const educationFeatures = [
    {
      title: 'Subjects & Units',
      description: 'Manage your academic subjects and course units',
      icon: '📚',
      route: ROUTES.EDUCATION.SUBJECT_UNIT,
      progress: 0,
    },
    {
      title: 'Assignment Tracker',
      description: 'Track assignments, projects, and deadlines',
      icon: '✅',
      route: 'AssignmentTracker',
      progress: 0,
    },
    {
      title: 'NPTEL Courses',
      description: 'Access and track your NPTEL course progress',
      icon: '🎓',
      route: 'NPTELCourses',
      progress: 0,
    },
    {
      title: 'Research Projects',
      description: 'Organize your research work and publications',
      icon: '🔬',
      route: 'ResearchProjects',
      progress: 0,
    },
    {
      title: 'Study & Sleep Logs',
      description: 'Record your daily study hours and sleep sessions',
      icon: '📖',
      route: 'StudyLogs',
      progress: 0,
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
        <Text style={styles.title}>Education Hub</Text>
        <Text style={styles.subtitle}>
          Manage your academic journey, {user?.username}!
        </Text>

        <Card style={styles.overviewCard}>
          <Card.Content>
            <Text style={styles.overviewTitle}>Today's Overview</Text>
            <View style={styles.overviewStats}>
              <View style={styles.overviewItem}>
                <Text style={styles.overviewValue}>0</Text>
                <Text style={styles.overviewLabel}>Pending Tasks</Text>
              </View>
              <View style={styles.overviewItem}>
                <Text style={styles.overviewValue}>0h</Text>
                <Text style={styles.overviewLabel}>Study Time</Text>
              </View>
              <View style={styles.overviewItem}>
                <Text style={styles.overviewValue}>6</Text>
                <Text style={styles.overviewLabel}>Active Subjects</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <View style={styles.featuresGrid}>
          {educationFeatures.map((feature, index) => (
            <Card key={index} style={styles.featureCard}>
              <Card.Content>
                <View style={styles.featureHeader}>
                  <Text style={styles.featureIcon}>{feature.icon}</Text>
                  <View style={styles.featureInfo}>
                    <Text style={styles.featureTitle}>{feature.title}</Text>
                    <Text style={styles.featureDescription}>
                      {feature.description}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.progressContainer}>
                  <Text style={styles.progressLabel}>Progress</Text>
                  <ProgressBar 
                    progress={feature.progress} 
                    color={colors.primary}
                    style={styles.progressBar}
                  />
                  <Text style={styles.progressText}>
                    {Math.round(feature.progress * 100)}%
                  </Text>
                </View>
                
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

        <Card style={styles.motivationCard}>
          <Card.Content>
            <Text style={styles.motivationTitle}>💪 Keep Going!</Text>
            <Text style={styles.motivationText}>
              "Education is the most powerful weapon which you can use to change the world." - Nelson Mandela
            </Text>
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
  overviewCard: {
    backgroundColor: colors.primary,
    marginBottom: 24,
    ...commonStyles.shadow,
  },
  overviewTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 16,
    textAlign: 'center',
    fontFamily: 'Oswald-Medium',
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  overviewItem: {
    alignItems: 'center',
  },
  overviewValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Oswald-Bold',
  },
  overviewLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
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
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  featureIcon: {
    fontSize: 24,
    marginRight: 12,
    marginTop: 2,
  },
  featureInfo: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 4,
    fontFamily: 'Oswald-Medium',
  },
  featureDescription: {
    fontSize: 14,
    color: colors.text,
    fontFamily: 'Oswald-Regular',
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressLabel: {
    fontSize: 12,
    color: colors.placeholder,
    marginBottom: 4,
    fontFamily: 'Oswald-Regular',
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    marginBottom: 4,
  },
  progressText: {
    fontSize: 12,
    color: colors.primary,
    textAlign: 'right',
    fontFamily: 'Oswald-Medium',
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
  motivationCard: {
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  motivationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 8,
    textAlign: 'center',
    fontFamily: 'Oswald-Medium',
  },
  motivationText: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'center',
    fontStyle: 'italic',
    fontFamily: 'Oswald-Regular',
  },
});

export default EducationHomeScreen;