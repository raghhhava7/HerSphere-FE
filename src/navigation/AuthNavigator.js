import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import { ROUTES } from '../utils/constants';
import LandingScreen from '../screens/Auth/LandingScreen';
import LoginScreen from '../screens/Auth/LoginScreen';
import SignupScreen from '../screens/Auth/SignupScreen';

const AuthStack = createStackNavigator();

const AuthNavigator = () => {
  return (
    <AuthStack.Navigator 
      initialRouteName={ROUTES.AUTH.LANDING}
      screenOptions={{
        headerShown: false,
      }}
    >
      <AuthStack.Screen name={ROUTES.AUTH.LANDING} component={LandingScreen} />
      <AuthStack.Screen name={ROUTES.AUTH.LOGIN} component={LoginScreen} />
      <AuthStack.Screen name={ROUTES.AUTH.SIGNUP} component={SignupScreen} />
    </AuthStack.Navigator>
  );
};

export default AuthNavigator;