import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import * as Font from 'expo-font';
import { View, ActivityIndicator, Text } from 'react-native';

// Import providers
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Import navigation
import AppNavigator from './navigation';

// Import theme
import { theme } from './utils/theme';

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    async function loadFonts() {
      await Font.loadAsync({
        'Oswald-Regular': require('../assets/fonts/Oswald/static/Oswald-Regular.ttf'),
        'Oswald-Medium': require('../assets/fonts/Oswald/static/Oswald-Medium.ttf'),
        'Oswald-Light': require('../assets/fonts/Oswald/static/Oswald-Light.ttf'),
        'Oswald-ExtraLight': require('../assets/fonts/Oswald/static/Oswald-ExtraLight.ttf'),
        'Oswald-Bold': require('../assets/fonts/Oswald/static/Oswald-Bold.ttf'),
        'SpecialGothicExpandedOne-Regular': require('../assets/fonts/Special_Gothic_Expanded_One/SpecialGothicExpandedOne-Regular.ttf'),
      });
      setFontsLoaded(true);
    }

    loadFonts();
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <ThemeProvider>
          <AuthProvider>
            <NavigationContainer>
              <View style={{ position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: '#f0f0f0', padding: 10, zIndex: 1000 }}>
                <Text style={{ textAlign: 'center', color: '#666' }}>Web Preview Mode - Some animations disabled</Text>
              </View>
              <AppNavigator />
              <StatusBar style="auto" />
            </NavigationContainer>
          </AuthProvider>
        </ThemeProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}