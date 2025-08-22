import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import { ROUTES } from '../utils/constants';
import DashboardScreen from '../screens/DashboardScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import HealthHomeScreen from '../screens/Health/HealthHomeScreen';
import EducationHomeScreen from '../screens/Education/EducationHomeScreen';
import PeriodTrackerScreen from '../screens/Health/PeriodTrackerScreen';
import WaterTrackingScreen from '../screens/Health/WaterTrackingScreen';
import ExerciseLogScreen from '../screens/Health/ExerciseLogScreen';
import TypingPracticeScreen from '../screens/Health/TypingPracticeScreen';
import KriyaTrackerScreen from '../screens/Health/KriyaTrackerScreen';
import HealthUploadScreen from '../screens/Health/HealthUploadScreen';
import SubjectUnitScreen from '../screens/Education/SubjectUnitScreen';
import SubjectDetailScreen from '../screens/Education/SubjectDetailScreen';
import UnitDetailScreen from '../screens/Education/UnitDetailScreen';
import AssignmentTrackerScreen from '../screens/Education/AssignmentTrackerScreen';
import NPTELCoursesScreen from '../screens/Education/NPTELCoursesScreen';
import ResearchProjectsScreen from '../screens/Education/ResearchProjectsScreen';
import StudySleepLogsScreen from '../screens/Education/StudySleepLogsScreen';
import NotesResourcesScreen from '../screens/Education/NotesResourcesScreen';

const AppStack = createStackNavigator();

const AppNavigator = () => {
  return (
    <AppStack.Navigator
      initialRouteName={ROUTES.MAIN.DASHBOARD}
      screenOptions={{
        headerShown: true,
      }}
    >
      <AppStack.Screen name={ROUTES.MAIN.DASHBOARD} component={DashboardScreen} />
      <AppStack.Screen name={ROUTES.MAIN.ANALYTICS} component={AnalyticsScreen} />
      <AppStack.Screen 
        name={ROUTES.MAIN.PROFILE} 
        component={ProfileScreen}
        options={{ title: 'Profile Settings' }}
      />
      <AppStack.Screen 
        name={ROUTES.HEALTH.HOME} 
        component={HealthHomeScreen}
        options={{ title: 'Health Hub' }}
      />
      <AppStack.Screen 
        name={ROUTES.EDUCATION.HOME} 
        component={EducationHomeScreen}
        options={{ title: 'Education Hub' }}
      />
      <AppStack.Screen 
        name={ROUTES.HEALTH.PERIOD_TRACKER} 
        component={PeriodTrackerScreen}
        options={{ title: 'Period Tracker' }}
      />
      <AppStack.Screen 
        name={ROUTES.HEALTH.WATER_TRACKING} 
        component={WaterTrackingScreen}
        options={{ title: 'Water Tracking' }}
      />
      <AppStack.Screen 
        name={ROUTES.EDUCATION.SUBJECT_UNIT} 
        component={SubjectUnitScreen}
        options={{ title: 'Subjects & Units' }}
      />
      <AppStack.Screen 
        name="SubjectDetail" 
        component={SubjectDetailScreen}
        options={{ title: 'Subject Details' }}
      />
      <AppStack.Screen 
        name="UnitDetail" 
        component={UnitDetailScreen}
        options={{ title: 'Unit Details' }}
      />
      <AppStack.Screen 
        name="ExerciseLog" 
        component={ExerciseLogScreen}
        options={{ title: 'Exercise Log' }}
      />
      <AppStack.Screen 
        name={ROUTES.HEALTH.TYPING_PRACTICE} 
        component={TypingPracticeScreen}
        options={{ title: 'Typing Practice' }}
      />
      <AppStack.Screen 
        name="KriyaTracker" 
        component={KriyaTrackerScreen}
        options={{ title: 'Kriya Tracker' }}
      />
      <AppStack.Screen 
        name="HealthUpload" 
        component={HealthUploadScreen}
        options={{ title: 'Health Upload' }}
      />
      <AppStack.Screen 
        name="AssignmentTracker" 
        component={AssignmentTrackerScreen}
        options={{ title: 'Assignment Tracker' }}
      />
      <AppStack.Screen 
        name="NPTELCourses" 
        component={NPTELCoursesScreen}
        options={{ title: 'NPTEL Courses' }}
      />
      <AppStack.Screen 
        name="ResearchProjects" 
        component={ResearchProjectsScreen}
        options={{ title: 'Research Projects' }}
      />
      <AppStack.Screen 
        name="StudyLogs" 
        component={StudySleepLogsScreen}
        options={{ title: 'Study & Sleep Logs' }}
      />
      <AppStack.Screen 
        name="NotesResources" 
        component={NotesResourcesScreen}
        options={{ title: 'Notes & Resources' }}
      />
    </AppStack.Navigator>
  );
};

export default AppNavigator;