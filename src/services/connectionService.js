import axios from 'axios';
import { Platform } from 'react-native';

// Multiple server URLs to try for better connectivity
const getServerUrls = () => {
  if (__DEV__ && Platform.OS === 'android') {
    return [
      'http://10.0.2.2:3001',      // Android emulator localhost (primary)
      'http://192.168.1.100:3001', // Common local network IP
      'http://10.37.63.88:3001',   // Machine IP
      'http://localhost:3001',      // Direct localhost
      'http://127.0.0.1:3001'      // IP localhost
    ];
  } else if (__DEV__ && Platform.OS === 'ios') {
    return [
      'http://localhost:3001',      // iOS simulator can use localhost
      'http://127.0.0.1:3001',
      'http://10.37.63.88:3001'
    ];
  }
  return ['http://localhost:3001'];
};

// Test connection to a server URL
const testConnection = async (baseURL, timeout = 3000) => {
  try {
    console.log(`Testing connection to: ${baseURL}`);
    const response = await axios.get('/', {
      baseURL,
      timeout,
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
    
    if (response.status === 200 && response.data) {
      console.log(`✅ Connection successful to: ${baseURL}`);
      console.log(`Server response: ${response.data.message || 'OK'}`);
      return true;
    }
    return false;
  } catch (error) {
    console.log(`❌ Connection failed to: ${baseURL} - ${error.message}`);
    if (error.code === 'ECONNABORTED') {
      console.log(`   Timeout after ${timeout}ms`);
    } else if (error.code === 'ECONNREFUSED') {
      console.log(`   Connection refused - server may not be running`);
    }
    return false;
  }
};

// Find the best working server URL
export const findWorkingServerUrl = async () => {
  const urls = getServerUrls();
  
  console.log('🔍 Finding best server connection...');
  
  // For development, try a quick test first
  if (__DEV__) {
    // Try the primary Android emulator URL first with a quick test
    const primaryUrl = 'http://10.0.2.2:3001';
    console.log(`🚀 Quick test for primary URL: ${primaryUrl}`);
    
    try {
      const quickTest = await axios.get('/', {
        baseURL: primaryUrl,
        timeout: 2000,
        headers: { 'Accept': 'application/json' }
      });
      
      if (quickTest.status === 200) {
        console.log(`✅ Primary URL working: ${primaryUrl}`);
        return primaryUrl;
      }
    } catch (error) {
      console.log(`❌ Primary URL failed: ${error.message}`);
    }
  }
  
  // If quick test fails, try all URLs
  for (const url of urls) {
    const isWorking = await testConnection(url);
    if (isWorking) {
      console.log(`🎯 Using server URL: ${url}`);
      return url;
    }
  }
  
  console.error('❌ No working server found. Using fallback.');
  console.log('💡 Make sure the backend server is running on port 3001');
  return urls[0]; // Return first URL as fallback
};

// Create axios instance with dynamic base URL
export const createAxiosInstance = async () => {
  const baseURL = await findWorkingServerUrl();
  
  const instance = axios.create({
    baseURL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Add request interceptor
  instance.interceptors.request.use(
    (config) => {
      console.log(`[${Platform.OS}] Making ${config.method.toUpperCase()} request to: ${config.baseURL}${config.url}`);
      console.log(`Request timestamp: ${new Date().toISOString()}`);
      return config;
    },
    (error) => {
      console.error(`[${Platform.OS}] Request setup error:`, error);
      return Promise.reject(error);
    }
  );

  // Add response interceptor
  instance.interceptors.response.use(
    (response) => {
      console.log(`[${Platform.OS}] Response from ${response.config.url}: Status ${response.status}`);
      return response;
    },
    async (error) => {
      if (error.response) {
        console.error(`[${Platform.OS}] Error response from ${error.config?.url}: Status ${error.response.status}`);
        console.error('Error data:', error.response.data);
      } else if (error.request) {
        console.error(`[${Platform.OS}] No response received. Network error possible.`);
        console.error('Request details:', {
          url: error.config?.url,
          baseURL: error.config?.baseURL,
          method: error.config?.method,
          timeout: error.config?.timeout
        });
        
        if (error.code === 'ECONNABORTED') {
          console.error('Request timed out. Please check server availability or increase timeout.');
        }
      } else {
        console.error(`[${Platform.OS}] Error setting up request:`, error.message);
      }
      return Promise.reject(error);
    }
  );

  return instance;
};