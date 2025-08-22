import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, ActivityIndicator, TouchableOpacity, Animated } from 'react-native';
import { Button, Card, Surface } from 'react-native-paper';
// Using View with backgroundColor as fallback for LinearGradient
// import LinearGradient from 'react-native-linear-gradient';

// Hooks
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { colors, commonStyles } from '../utils/theme';
import { ROUTES } from '../utils/constants';
import { loadUserData, getCachedUserData } from '../services/dataService';

const DashboardScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { showSuccess, showInfo, showError } = useToast();
  const { width } = Dimensions.get('window');
  
  // State for user data
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Animation values - Start with visible values to prevent white screen
  const fadeAnim = new Animated.Value(1);
  const slideAnim = new Animated.Value(0);
  const scaleAnim = new Animated.Value(1);

  // Load user data on component mount and when user changes
  useEffect(() => {
    if (user) {
      loadDashboardData();
      startAnimations();
      const welcomeMessage = user.dataExists 
        ? `🏠 Welcome back, ${user.username}! Your data is ready.`
        : `🏠 Welcome to your dashboard, ${user.username}!`;
      showSuccess(welcomeMessage, 4000);
    } else {
      // Start animations even without user to show the screen
      startAnimations();
    }
  }, [user?.id]);

  // Start entrance animations
  const startAnimations = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Try to load cached data first for faster UI
      const cachedData = await getCachedUserData();
      if (cachedData) {
        setUserData(cachedData);
        setLoading(false);
      }
      
      // Then load fresh data from server
      const result = await loadUserData();
      if (result.success) {
        setUserData(result.data);
        if (!cachedData) {
          showSuccess('📊 Dashboard data loaded successfully!');
        }
      } else {
        if (!cachedData) {
          showError(result.error || 'Failed to load dashboard data');
        }
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      showError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
    showInfo('🔄 Dashboard refreshed!');
  };

  const handleLogout = async () => {
    const result = await logout();
    if (result.success) {
      showInfo('👋 See you later! Logged out successfully.');
    }
  };

  // Calculate real statistics from user data
  const calculateStats = () => {
    if (!userData || !userData.data) {
      return [
        { title: 'Health Entries', value: '0', icon: '💊', color: '#FF6B6B' },
        { title: 'Study Hours', value: '0h', icon: '📚', color: '#4ECDC4' },
        { title: 'Tasks Done', value: '0', icon: '✅', color: '#45B7D1' },
        { title: 'Water Goal', value: '0%', icon: '💧', color: '#96CEB4' },
      ];
    }

    const { data } = userData;
    const today = new Date().toISOString().split('T')[0];

    // Health entries count (today's entries) - with safety checks
    const healthEntries = [
      ...(data.waterIntake || []).filter(entry => entry.date === today),
      ...(data.exerciseTracker || []).filter(entry => entry.date === today),
      ...(data.typingPractice || []).filter(entry => entry.date === today),
      ...(data.shambhaviKriya || []).filter(entry => entry.date === today),
    ].length;

    // Study hours (today's total) - check both old and new data structures
    let studyHours = 0;
    if (data.studyLogs && Array.isArray(data.studyLogs)) {
      const todayStudyLog = data.studyLogs.find(log => log.date === today);
      studyHours = todayStudyLog ? todayStudyLog.hours : 0;
    } else if (data.studySleepLogs && Array.isArray(data.studySleepLogs)) {
      const todayStudySleepLog = data.studySleepLogs.find(log => log.date === today);
      studyHours = todayStudySleepLog ? parseFloat(todayStudySleepLog.study_hours) || 0 : 0;
    }

    // Completed tasks count - with safety checks
    const completedTasks = [
      ...(data.tasks || []).filter(task => task.completed),
      ...(data.educationTasks || []).filter(task => task.completed),
    ].length;

    // Water goal percentage (assuming 2000ml daily goal) - with safety checks
    const todayWater = (data.waterIntake || []).find(entry => entry.date === today);
    const waterPercentage = todayWater ? Math.min(Math.round((todayWater.amount_ml / 2000) * 100), 100) : 0;

    return [
      { title: 'Health Entries', value: healthEntries.toString(), icon: '💊', color: '#FF6B6B' },
      { title: 'Study Hours', value: `${studyHours}h`, icon: '📚', color: '#4ECDC4' },
      { title: 'Tasks Done', value: completedTasks.toString(), icon: '✅', color: '#45B7D1' },
      { title: 'Water Goal', value: `${waterPercentage}%`, icon: '💧', color: '#96CEB4' },
    ];
  };

  const quickStats = calculateStats();

  return (
    <View style={styles.container}>
      {/* Header Section with Profile */}
      <View style={styles.headerSection}>
        <View style={styles.profileContainer}>
          <View style={styles.profileImageContainer}>
            <View style={styles.profileImage}>
              <Text style={styles.profileInitial}>
                {user?.username?.charAt(0)?.toUpperCase() || 'U'}
              </Text>
            </View>
          </View>
          <Text style={styles.profileName}>{user?.username || 'User'}</Text>
          <Text style={styles.memberSince}>
            Member since {new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </Text>
          
          <TouchableOpacity 
            style={styles.shareButton}
            onPress={() => navigation.navigate(ROUTES.MAIN.PROFILE)}
          >
            <Text style={styles.shareButtonText}>View Profile</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content Grid */}
      <ScrollView style={styles.contentSection} showsVerticalScrollIndicator={false}>
        <View style={styles.gridContainer}>
          {/* Row 1 */}
          <View style={styles.gridRow}>
            <TouchableOpacity 
              style={[styles.gridCard, styles.healthCard]}
              onPress={() => navigation.navigate(ROUTES.HEALTH.HOME)}
            >
              <View style={[styles.cardIcon, { backgroundColor: '#4ECDC4' }]}>
                <Text style={styles.iconText}>H</Text>
              </View>
              <Text style={styles.cardTitle}>Health Hub</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.gridCard, styles.educationCard]}
              onPress={() => navigation.navigate(ROUTES.EDUCATION.HOME)}
            >
              <View style={[styles.cardIcon, { backgroundColor: '#FF6B6B' }]}>
                <Text style={styles.iconText}>E</Text>
              </View>
              <Text style={styles.cardTitle}>Education Hub</Text>
            </TouchableOpacity>
          </View>

          {/* Row 2 */}
          <View style={styles.gridRow}>
            <TouchableOpacity 
              style={[styles.gridCard, styles.analyticsCard]}
              onPress={() => navigation.navigate(ROUTES.MAIN.ANALYTICS)}
            >
              <View style={[styles.cardIcon, { backgroundColor: '#9B59B6' }]}>
                <Text style={styles.iconText}>A</Text>
              </View>
              <Text style={styles.cardTitle}>Analytics</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.gridCard, styles.refreshCard]}
              onPress={handleRefresh}
              disabled={refreshing}
            >
              <View style={[styles.cardIcon, { backgroundColor: '#F39C12' }]}>
                <Text style={styles.iconText}>{refreshing ? 'R' : 'R'}</Text>
              </View>
              <Text style={styles.cardTitle}>
                {refreshing ? 'Refreshing...' : 'Refresh Data'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Row 3 - Stats */}
          <View style={styles.gridRow}>
            <View style={[styles.gridCard, styles.statsCard]}>
              <View style={[styles.cardIcon, { backgroundColor: '#3498DB' }]}>
                <Text style={styles.iconText}>S</Text>
              </View>
              <Text style={styles.cardTitle}>Today's Stats</Text>
              <Text style={styles.cardSubtitle}>
                {quickStats[0]?.value} Health • {quickStats[1]?.value} Study
              </Text>
            </View>
            
            <TouchableOpacity 
              style={[styles.gridCard, styles.logoutCard]}
              onPress={handleLogout}
            >
              <View style={[styles.cardIcon, { backgroundColor: '#E74C3C' }]}>
                <Text style={styles.iconText}>L</Text>
              </View>
              <Text style={styles.cardTitle}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* About Section */}
        <View style={styles.aboutSection}>
          <Text style={styles.aboutTitle}>About HerSphere</Text>
          <Text style={styles.aboutText}>
            Your comprehensive health and education companion designed to help you track your wellness journey and academic progress.
          </Text>
          <View style={styles.featuresList}>
            <Text style={styles.featureItem}>• Health tracking and monitoring</Text>
            <Text style={styles.featureItem}>• Education and study management</Text>
            <Text style={styles.featureItem}>• Progress analytics and insights</Text>
          </View>
        </View>

        {/* Copyright */}
        <Text style={styles.copyrightText}>
          HerSphere rights reserved to Raghava
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#667eea',
  },
  // Header Section Styles
  headerSection: {
    backgroundColor: '#667eea',
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  profileContainer: {
    alignItems: 'center',
  },
  profileImageContainer: {
    marginBottom: 16,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  profileInitial: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Oswald-Bold',
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
    fontFamily: 'Oswald-Bold',
  },
  memberSince: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 20,
    fontFamily: 'Oswald-Regular',
  },
  shareButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  shareButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Oswald-Medium',
  },
  // Content Section Styles
  contentSection: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    marginTop: -25,
    paddingTop: 25,
  },
  gridContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  gridCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
    ...commonStyles.shadow,
  },
  cardIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconText: {
    fontSize: 20,
    color: 'white',
    fontWeight: 'bold',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    fontFamily: 'Oswald-Medium',
  },
  cardSubtitle: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
    marginTop: 4,
    fontFamily: 'Oswald-Regular',
  },
  // Card-specific styles
  healthCard: {
    backgroundColor: colors.surface,
  },
  educationCard: {
    backgroundColor: colors.surface,
  },
  analyticsCard: {
    backgroundColor: colors.surface,
  },
  refreshCard: {
    backgroundColor: colors.surface,
  },
  statsCard: {
    backgroundColor: colors.surface,
  },
  logoutCard: {
    backgroundColor: colors.surface,
  },
  // About Section Styles
  aboutSection: {
    margin: 20,
    padding: 20,
    backgroundColor: colors.surface,
    borderRadius: 16,
    ...commonStyles.shadow,
  },
  aboutTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 12,
    fontFamily: 'Oswald-Bold',
  },
  aboutText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    marginBottom: 16,
    fontFamily: 'Oswald-Regular',
  },
  featuresList: {
    marginTop: 8,
  },
  featureItem: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Regular',
  },
  copyrightText: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
    margin: 20,
    fontStyle: 'italic',
    fontFamily: 'Oswald-Regular',
  },
  // Header Section Styles
  headerSection: {
    backgroundColor: '#667eea',
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  profileContainer: {
    alignItems: 'center',
  },
  profileImageContainer: {
    marginBottom: 16,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  profileInitial: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Oswald-Bold',
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
    fontFamily: 'Oswald-Bold',
  },
  memberSince: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 20,
    fontFamily: 'Oswald-Regular',
  },
  shareButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  shareButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Oswald-Medium',
  },
  // Content Section Styles
  contentSection: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    marginTop: -25,
    paddingTop: 25,
  },
  gridContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  gridCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
    ...commonStyles.shadow,
  },
  cardIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconText: {
    fontSize: 20,
    color: 'white',
    fontWeight: 'bold',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    fontFamily: 'Oswald-Medium',
  },
  cardSubtitle: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
    marginTop: 4,
    fontFamily: 'Oswald-Regular',
  },
  // Card-specific styles
  healthCard: {
    backgroundColor: colors.surface,
  },
  educationCard: {
    backgroundColor: colors.surface,
  },
  analyticsCard: {
    backgroundColor: colors.surface,
  },
  refreshCard: {
    backgroundColor: colors.surface,
  },
  statsCard: {
    backgroundColor: colors.surface,
  },
  logoutCard: {
    backgroundColor: colors.surface,
  },
  // About Section Styles
  aboutSection: {
    margin: 20,
    padding: 20,
    backgroundColor: colors.surface,
    borderRadius: 16,
    ...commonStyles.shadow,
  },
  aboutTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 12,
    fontFamily: 'Oswald-Bold',
  },
  aboutText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    marginBottom: 16,
    fontFamily: 'Oswald-Regular',
  },
  featuresList: {
    marginTop: 8,
  },
  featureItem: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Regular',
  },
  copyrightText: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
    margin: 20,
    fontStyle: 'italic',
    fontFamily: 'Oswald-Regular',
  },
  headerGradient: {
    paddingTop: 40,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: 'center',
  },
  welcomeSection: {
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'Oswald-Regular',
  },
  userName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
    fontFamily: 'Oswald-Bold',
  },
  dateText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'Oswald-Regular',
  },
  content: {
    padding: 20,
    marginTop: -20,
  },
  statsContainer: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: colors.surface,
    marginBottom: 24,
    ...commonStyles.shadow,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
    textAlign: 'center',
    fontFamily: 'Oswald-Medium',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    marginBottom: 12,
    backgroundColor: colors.background,
    borderTopWidth: 3,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 4,
    fontFamily: 'Oswald-Bold',
  },
  statTitle: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
    fontFamily: 'Oswald-Regular',
  },
  featuresContainer: {
    marginBottom: 24,
  },
  featuresTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 20,
    textAlign: 'center',
    fontFamily: 'Oswald-Medium',
  },
  featureCard: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    ...commonStyles.shadow,
  },
  featureGradient: {
    borderRadius: 16,
  },
  featureContent: {
    padding: 20,
  },
  featureHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  featureIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  featureInfo: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
    fontFamily: 'Oswald-Bold',
  },
  featureDescription: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 20,
    fontFamily: 'Oswald-Regular',
  },
  buttonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  featureButton: {
    borderRadius: 8,
    width: '80%',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  buttonContent: {
    height: 48,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'Oswald-Medium',
  },
  actionsContainer: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    ...commonStyles.shadow,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 15,
  },
  profileButton: {
    backgroundColor: colors.primary,
    borderRadius: 25,
    flex: 1,
    marginRight: 10,
  },
  refreshButton: {
    borderColor: colors.primary,
    borderRadius: 25,
    flex: 1,
    marginLeft: 10,
  },
  logoutButton: {
    borderColor: colors.error,
    borderRadius: 25,
    paddingHorizontal: 20,
  },
  copyrightText: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
    marginTop: 16,
    fontStyle: 'italic',
    fontFamily: 'Oswald-Regular',
  },
  // Modern UI Styles
  modernHeader: {
    height: 200,
    overflow: 'hidden',
  },
  gradientHeader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 20,
    backgroundColor: '#667eea', // Modern gradient-like color
  },
  modernWelcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    fontFamily: 'Oswald-Bold',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  modernUserName: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.95)',
    textAlign: 'center',
    marginTop: 8,
    fontFamily: 'Oswald-Medium',
  },
  modernDateText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: 4,
    fontFamily: 'Oswald-Regular',
  },
  aboutCard: {
    marginBottom: 24,
    backgroundColor: colors.surface,
    borderRadius: 16,
    ...commonStyles.shadow,
  },
  aboutTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 16,
    textAlign: 'center',
    fontFamily: 'Oswald-Bold',
  },
  aboutText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 22,
    textAlign: 'left',
    fontFamily: 'Oswald-Regular',
  },
  aboutFeature: {
    fontWeight: 'bold',
    color: colors.primary,
    fontFamily: 'Oswald-Medium',
  },
  modernActionsContainer: {
    padding: 20,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    ...commonStyles.shadow,
    marginBottom: 20,
  },
  modernActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 16,
  },
  modernProfileButton: {
    flex: 1,
    marginRight: 8,
    borderRadius: 25,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  modernRefreshButton: {
    flex: 1,
    marginLeft: 8,
    borderRadius: 25,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  modernLogoutButton: {
    width: '100%',
    borderRadius: 25,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  modernButtonGradient: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modernButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Oswald-Medium',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  modernCopyrightText: {
    fontSize: 12,
    color: colors.primary,
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic',
    fontFamily: 'Oswald-Regular',
    opacity: 0.8,
  },
  // Modern button background colors
  profileButtonBg: {
    backgroundColor: '#667eea',
  },
  refreshButtonBg: {
    backgroundColor: '#4facfe',
  },
  logoutButtonBg: {
    backgroundColor: '#ff6b6b',
  },
});

export default DashboardScreen;