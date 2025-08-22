import axios from 'axios';
import { Platform } from 'react-native';

// Simple connection service focused on primary URL
const getBaseURL = () => {
  if (Platform.OS === 'android') {
    return 'http://10.37.63.88:3001'; // Android emulator URL
  } else if (Platform.OS === 'ios') {
    return 'http://localhost:3001'; // iOS simulator URL
  }
  return 'http://localhost:3001'; // Web fallback
};

const BASE_URL = getBaseURL();
// No fallback URLs - backend only runs on port 3001

console.log(`🔧 Using base URL: ${BASE_URL} for platform: ${Platform.OS}`);

// Test if a URL is working
const testURL = async (url, timeout = 5000) => {
  try {
    const response = await axios.get('/', {
      baseURL: url,
      timeout,
      headers: { 'Accept': 'application/json' }
    });
    return response.status === 200;
  } catch (error) {
    return false;
  }
};

// Simple connection check
const checkConnection = async () => {
  console.log('🔍 Testing server connection...');
  
  try {
    const response = await axios.get('/', {
      baseURL: BASE_URL,
      timeout: 5000,
      headers: { 'Accept': 'application/json' }
    });
    
    if (response.status === 200) {
      console.log('✅ Server connection successful');
      return true;
    }
  } catch (error) {
    console.error('❌ Server connection failed:', error.message);
  }
  
  return false;
};

// Create a simple axios instance with clear error handling
const createSimpleAxiosInstance = () => {
  // Check connection before creating instance
  checkConnection().catch(err => {
    console.warn('Initial connection check failed:', err.message);
  });
  
  const instance = axios.create({
    baseURL: BASE_URL,
    timeout: 30000, // Increased timeout for better reliability
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  });

  // Request interceptor with logging
  instance.interceptors.request.use(
    (config) => {
      console.log(`📤 ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
      return config;
    },
    (error) => {
      console.error('❌ Request error:', error.message);
      return Promise.reject(error);
    }
  );

  // Response interceptor with clear error handling
  instance.interceptors.response.use(
    (response) => {
      console.log(`✅ ${response.status} ${response.config.url}`);
      return response;
    },
    (error) => {
      // Log the error with clear messages
      if (error.response) {
        // Server responded with error status
        console.error(`❌ ${error.response.status} ${error.config?.url}`);
        console.error('Error:', error.response.data?.error || error.response.data?.message);
      } else if (error.request) {
        // No response received
        console.error(`❌ Network error for ${error.config?.url}`);
        console.error('Details:', error.message);
        console.error('💡 Make sure the backend server is running on port 3000');
      } else {
        // Request setup error
        console.error('❌ Request setup error:', error.message);
      }
      
      return Promise.reject(error);
    }
  );

  return instance;
};

// API endpoints for all database tables
const API_ENDPOINTS = {
  // User management
  users: '/api/users',
  auth: '/api/auth',
  profile: '/api/profile',
  
  // Health tracking
  healthUploads: '/api/health/uploads',
  periodTracker: '/api/health/period',
  constipationTracker: '/api/health/constipation',
  waterIntake: '/api/health/water',
  exerciseTracker: '/api/health/exercise',
  shambhaviKriya: '/api/health/shambhavi',
  sleepLogs: '/api/health/sleep',
  
  // Education
  subjects: '/api/education/subjects',
  units: '/api/education/units',
  tasks: '/api/education/tasks',
  nptelTasks: '/api/education/nptel',
  educationTasks: '/api/education/general',
  researchProjects: '/api/education/research',
  studyLogs: '/api/education/study',
  typingPractice: '/api/education/typing',
  
  // Analytics
  analytics: '/api/analytics',
  
  // Notifications
  notifications: '/api/notifications'
};

// Create a service object with methods for each endpoint
const createApiService = (axiosInstance) => {
  return {
    // User management
    users: {
      getAll: () => axiosInstance.get(API_ENDPOINTS.users),
      getById: (id) => axiosInstance.get(`${API_ENDPOINTS.users}/${id}`),
      create: (data) => axiosInstance.post(API_ENDPOINTS.users, data),
      update: (id, data) => axiosInstance.put(`${API_ENDPOINTS.users}/${id}`, data),
      delete: (id) => axiosInstance.delete(`${API_ENDPOINTS.users}/${id}`)
    },
    
    auth: {
      login: (credentials) => axiosInstance.post(`${API_ENDPOINTS.auth}/login`, credentials),
      register: (userData) => axiosInstance.post(`${API_ENDPOINTS.auth}/register`, userData),
      logout: () => axiosInstance.post(`${API_ENDPOINTS.auth}/logout`),
      refreshToken: () => axiosInstance.post(`${API_ENDPOINTS.auth}/refresh-token`)
    },
    
    profile: {
      get: () => axiosInstance.get(API_ENDPOINTS.profile),
      update: (data) => axiosInstance.put(API_ENDPOINTS.profile, data),
      updateAvatar: (formData) => axiosInstance.post(`${API_ENDPOINTS.profile}/avatar`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
    },
    
    // Health tracking
    health: {
      uploads: {
        getAll: () => axiosInstance.get(API_ENDPOINTS.healthUploads),
        upload: (formData) => axiosInstance.post(API_ENDPOINTS.healthUploads, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        }),
        delete: (id) => axiosInstance.delete(`${API_ENDPOINTS.healthUploads}/${id}`)
      },
      
      period: {
        getAll: () => axiosInstance.get(API_ENDPOINTS.periodTracker),
        add: (data) => axiosInstance.post(API_ENDPOINTS.periodTracker, data),
        update: (id, data) => axiosInstance.put(`${API_ENDPOINTS.periodTracker}/${id}`, data),
        delete: (id) => axiosInstance.delete(`${API_ENDPOINTS.periodTracker}/${id}`)
      },
      
      constipation: {
        getAll: () => axiosInstance.get(API_ENDPOINTS.constipationTracker),
        getByDate: (date) => axiosInstance.get(`${API_ENDPOINTS.constipationTracker}?date=${date}`),
        add: (data) => axiosInstance.post(API_ENDPOINTS.constipationTracker, data),
        update: (id, data) => axiosInstance.put(`${API_ENDPOINTS.constipationTracker}/${id}`, data)
      },
      
      water: {
        getAll: () => axiosInstance.get(API_ENDPOINTS.waterIntake),
        getByDate: (date) => axiosInstance.get(`${API_ENDPOINTS.waterIntake}?date=${date}`),
        add: (data) => axiosInstance.post(API_ENDPOINTS.waterIntake, data),
        update: (id, data) => axiosInstance.put(`${API_ENDPOINTS.waterIntake}/${id}`, data)
      },
      
      exercise: {
        getAll: () => axiosInstance.get(API_ENDPOINTS.exerciseTracker),
        getByDate: (date) => axiosInstance.get(`${API_ENDPOINTS.exerciseTracker}?date=${date}`),
        add: (data) => axiosInstance.post(API_ENDPOINTS.exerciseTracker, data),
        update: (id, data) => axiosInstance.put(`${API_ENDPOINTS.exerciseTracker}/${id}`, data),
        delete: (id) => axiosInstance.delete(`${API_ENDPOINTS.exerciseTracker}/${id}`)
      },
      
      shambhavi: {
        getAll: () => axiosInstance.get(API_ENDPOINTS.shambhaviKriya),
        getByDate: (date) => axiosInstance.get(`${API_ENDPOINTS.shambhaviKriya}?date=${date}`),
        add: (data) => axiosInstance.post(API_ENDPOINTS.shambhaviKriya, data),
        update: (id, data) => axiosInstance.put(`${API_ENDPOINTS.shambhaviKriya}/${id}`, data)
      },
      
      sleep: {
        getAll: () => axiosInstance.get(API_ENDPOINTS.sleepLogs),
        getByDate: (date) => axiosInstance.get(`${API_ENDPOINTS.sleepLogs}?date=${date}`),
        add: (data) => axiosInstance.post(API_ENDPOINTS.sleepLogs, data),
        update: (id, data) => axiosInstance.put(`${API_ENDPOINTS.sleepLogs}/${id}`, data)
      }
    },
    
    // Education
    education: {
      subjects: {
        getAll: () => axiosInstance.get(API_ENDPOINTS.subjects),
        getById: (id) => axiosInstance.get(`${API_ENDPOINTS.subjects}/${id}`),
        create: (data) => axiosInstance.post(API_ENDPOINTS.subjects, data),
        update: (id, data) => axiosInstance.put(`${API_ENDPOINTS.subjects}/${id}`, data),
        delete: (id) => axiosInstance.delete(`${API_ENDPOINTS.subjects}/${id}`)
      },
      
      units: {
        getAll: (subjectId) => axiosInstance.get(`${API_ENDPOINTS.units}?subject_id=${subjectId}`),
        getById: (id) => axiosInstance.get(`${API_ENDPOINTS.units}/${id}`),
        create: (data) => axiosInstance.post(API_ENDPOINTS.units, data),
        update: (id, data) => axiosInstance.put(`${API_ENDPOINTS.units}/${id}`, data),
        delete: (id) => axiosInstance.delete(`${API_ENDPOINTS.units}/${id}`)
      },
      
      tasks: {
        getAll: (unitId) => axiosInstance.get(`${API_ENDPOINTS.tasks}?unit_id=${unitId}`),
        getById: (id) => axiosInstance.get(`${API_ENDPOINTS.tasks}/${id}`),
        create: (data) => axiosInstance.post(API_ENDPOINTS.tasks, data),
        update: (id, data) => axiosInstance.put(`${API_ENDPOINTS.tasks}/${id}`, data),
        delete: (id) => axiosInstance.delete(`${API_ENDPOINTS.tasks}/${id}`),
        toggleComplete: (id) => axiosInstance.patch(`${API_ENDPOINTS.tasks}/${id}/toggle`)
      },
      
      nptel: {
        getAll: () => axiosInstance.get(API_ENDPOINTS.nptelTasks),
        getById: (id) => axiosInstance.get(`${API_ENDPOINTS.nptelTasks}/${id}`),
        create: (data) => axiosInstance.post(API_ENDPOINTS.nptelTasks, data),
        update: (id, data) => axiosInstance.put(`${API_ENDPOINTS.nptelTasks}/${id}`, data),
        delete: (id) => axiosInstance.delete(`${API_ENDPOINTS.nptelTasks}/${id}`),
        toggleComplete: (id) => axiosInstance.patch(`${API_ENDPOINTS.nptelTasks}/${id}/toggle`)
      },
      
      general: {
        getAll: () => axiosInstance.get(API_ENDPOINTS.educationTasks),
        getById: (id) => axiosInstance.get(`${API_ENDPOINTS.educationTasks}/${id}`),
        create: (data) => axiosInstance.post(API_ENDPOINTS.educationTasks, data),
        update: (id, data) => axiosInstance.put(`${API_ENDPOINTS.educationTasks}/${id}`, data),
        delete: (id) => axiosInstance.delete(`${API_ENDPOINTS.educationTasks}/${id}`),
        toggleComplete: (id) => axiosInstance.patch(`${API_ENDPOINTS.educationTasks}/${id}/toggle`)
      },
      
      research: {
        getAll: () => axiosInstance.get(API_ENDPOINTS.researchProjects),
        getById: (id) => axiosInstance.get(`${API_ENDPOINTS.researchProjects}/${id}`),
        create: (data) => axiosInstance.post(API_ENDPOINTS.researchProjects, data),
        update: (id, data) => axiosInstance.put(`${API_ENDPOINTS.researchProjects}/${id}`, data),
        delete: (id) => axiosInstance.delete(`${API_ENDPOINTS.researchProjects}/${id}`)
      },
      
      study: {
        getAll: () => axiosInstance.get(API_ENDPOINTS.studyLogs),
        getByDate: (date) => axiosInstance.get(`${API_ENDPOINTS.studyLogs}?date=${date}`),
        add: (data) => axiosInstance.post(API_ENDPOINTS.studyLogs, data),
        update: (id, data) => axiosInstance.put(`${API_ENDPOINTS.studyLogs}/${id}`, data)
      },
      
      typing: {
        getAll: () => axiosInstance.get(API_ENDPOINTS.typingPractice),
        getByDate: (date) => axiosInstance.get(`${API_ENDPOINTS.typingPractice}?date=${date}`),
        add: (data) => axiosInstance.post(API_ENDPOINTS.typingPractice, data),
        update: (id, data) => axiosInstance.put(`${API_ENDPOINTS.typingPractice}/${id}`, data),
        toggleComplete: (id) => axiosInstance.patch(`${API_ENDPOINTS.typingPractice}/${id}/toggle`)
      }
    },
    
    // Analytics
    analytics: {
      getOverview: () => axiosInstance.get(`${API_ENDPOINTS.analytics}/overview`),
      getHealthStats: (period) => axiosInstance.get(`${API_ENDPOINTS.analytics}/health?period=${period}`),
      getEducationStats: (period) => axiosInstance.get(`${API_ENDPOINTS.analytics}/education?period=${period}`),
      getProductivityReport: (startDate, endDate) => axiosInstance.get(
        `${API_ENDPOINTS.analytics}/productivity?start=${startDate}&end=${endDate}`
      ),
      exportData: (type) => axiosInstance.get(`${API_ENDPOINTS.analytics}/export?type=${type}`, {
        responseType: 'blob'
      })
    },
    
    // Notifications
    notifications: {
      getAll: () => axiosInstance.get(API_ENDPOINTS.notifications),
      markAsRead: (id) => axiosInstance.patch(`${API_ENDPOINTS.notifications}/${id}/read`),
      markAllAsRead: () => axiosInstance.patch(`${API_ENDPOINTS.notifications}/read-all`),
      delete: (id) => axiosInstance.delete(`${API_ENDPOINTS.notifications}/${id}`),
      getSettings: () => axiosInstance.get(`${API_ENDPOINTS.notifications}/settings`),
      updateSettings: (settings) => axiosInstance.put(`${API_ENDPOINTS.notifications}/settings`, settings)
    }
  };
};

export { 
  createSimpleAxiosInstance, 
  BASE_URL, 
  checkConnection, 
  API_ENDPOINTS,
  createApiService 
};