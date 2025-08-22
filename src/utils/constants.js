// API Constants
export const API = {
  BASE_URL: 'http://10.37.63.88:3001', // Using Android emulator localhost mapping for better connectivity
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login',
      SIGNUP: '/auth/signup',
    },
    HEALTH: {
      UPLOAD: '/health/upload',
      PERIOD: '/health/period',
      CONSTIPATION: '/health/constipation',
      WATER: '/health/water',
      EXERCISE: '/health/exercise',
      KRIYA: '/health/kriya',
      TYPING: '/health/typing',
    },
    EDUCATION: {
      SUBJECTS: '/education/subjects',
      TASKS: '/education/tasks',
      NPTEL: '/education/nptel',
      RESEARCH: '/education/research',
    },
    LOGS: {
      STUDY: '/logs/study',
      SLEEP: '/logs/sleep',
      ALL: '/logs',
    },
    NOTIFICATIONS: {
      BASE: '/notifications',
    },
    ANALYTICS: {
      HEALTH: '/analytics/health',
      EDUCATION: '/analytics/education',
      INSIGHTS: '/analytics/insights',
      GOALS: '/analytics/goals',
      EXPORT: '/analytics/export',
    },
    PROFILE: {
      GET: '/profile',
      UPDATE: '/profile',
      DASHBOARD: '/profile/dashboard',
    },
  },
};

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_DATA: 'user_data',
};

// Navigation Routes
export const ROUTES = {
  AUTH: {
    LANDING: 'Landing',
    LOGIN: 'Login',
    SIGNUP: 'Signup',
  },
  MAIN: {
    DASHBOARD: 'Dashboard',
    ANALYTICS: 'Analytics',
    PROFILE: 'Profile',
  },
  EDUCATION: {
    HOME: 'EducationHome',
    SUBJECT_UNIT: 'SubjectUnit',
  },
  HEALTH: {
    HOME: 'HealthHome',
    PERIOD_TRACKER: 'PeriodTracker',
    WATER_TRACKING: 'WaterTracking',
    TYPING_PRACTICE: 'TypingPractice',
  },
};

// Validation Rules
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 6,
};