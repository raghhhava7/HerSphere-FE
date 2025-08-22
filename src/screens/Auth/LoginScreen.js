import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

// Components
import AuthCard from '../../components/Auth/AuthCard';
import FormInput from '../../components/Inputs/FormInput';
import FormButton from '../../components/Buttons/FormButton';
import AuthLoadingOverlay from '../../components/AuthLoadingOverlay';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { validateLoginForm } from '../../utils/validators';
import { colors, commonStyles } from '../../utils/theme';
import { ROUTES } from '../../utils/constants';

const { width, height } = Dimensions.get('window');

const LoginScreen = () => {
  const navigation = useNavigation();
  const { login, loading } = useAuth();
  const { showSuccess, showError } = useToast();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  
  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user types
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleLogin = async () => {
    const validation = validateLoginForm(formData);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      // Show validation error toast
      const firstError = Object.values(validation.errors)[0];
      if (firstError) {
        showError(firstError);
      }
      return;
    }
    
    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      // Show success toast
      showSuccess('🎉 Welcome back! Login successful!');
      // Clear any previous errors
      setErrors({});
      // Navigation to dashboard will happen automatically due to the isAuthenticated state change
    } else {
      setErrors({ general: result.error });
      showError(result.error || 'Login failed. Please try again.');
      console.log('Login error:', result.error);
    }
  };

  const handleForgotPassword = () => {
    // In a real app, navigate to forgot password screen
    alert('Forgot password functionality would be implemented here');
  };

  const navigateToSignup = () => {
    navigation.navigate(ROUTES.AUTH.SIGNUP);
  };

  const navigateBack = () => {
    navigation.navigate(ROUTES.AUTH.LANDING);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={navigateBack}>
        <Ionicons name="arrow-back" size={24} color={colors.primary} />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>
      
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <AuthCard>
          {/* Left side - Sign In */}
          <View style={styles.leftContainer}>
            <Text style={styles.title}>Sign in</Text>
            
            <Text style={styles.orText}>Or sign in using E-Mail Address</Text>
            
            {errors.general && <Text style={styles.errorText}>{errors.general}</Text>}
            
            <FormInput
              label="Email"
              value={formData.email}
              onChangeText={(text) => handleChange('email', text)}
              placeholder="Email"
              keyboardType="email-address"
              error={errors.email}
            />
            
            <FormInput
              label="Password"
              value={formData.password}
              onChangeText={(text) => handleChange('password', text)}
              placeholder="Password"
              secureTextEntry
              error={errors.password}
            />
            
            <TouchableOpacity onPress={handleForgotPassword}>
              <Text style={styles.forgotPasswordText}>Forgot your password?</Text>
            </TouchableOpacity>
            
            <FormButton
              title="Sign In"
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
              style={styles.signInButton}
            />
          </View>
          
          {/* Right side - Create Account */}
          <View style={styles.rightContainer}>
            <Text style={styles.createAccountTitle}>Create,{"\n"}Account!</Text>
            <Text style={styles.createAccountText}>
              Sign up if you still don't have an account …
            </Text>
            
            <FormButton
              title="Sign Up"
              onPress={navigateToSignup}
              mode="outlined"
              textColor="white"
              style={styles.signUpButton}
            />
          </View>
        </AuthCard>
      </ScrollView>
      
      {/* Loading Overlay */}
      <AuthLoadingOverlay 
        visible={loading} 
        message="Signing you in..." 
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 10,
  },
  backText: {
    marginLeft: 8,
    fontSize: 16,
    color: colors.primary,
    fontWeight: '600',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  leftContainer: {
    flex: 3,
    padding: 20,
    backgroundColor: colors.background,
  },
  rightContainer: {
    flex: 2,
    padding: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'SpecialGothicExpandedOne-Regular',
    fontSize: 28,
    marginBottom: 20,
    color: colors.text,
  },
  decorContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginVertical: 15,
    width: '100%',
  },
  orText: {
    textAlign: 'center',
    marginVertical: 15,
    color: colors.placeholder,
  },
  forgotPasswordText: {
    fontFamily: 'Oswald-Light',
    color: colors.primary,
    textAlign: 'right',
    marginTop: 5,
    marginBottom: 10,
  },
  signInButton: {
    marginTop: 10,
  },
  createAccountTitle: {
    fontFamily: 'Oswald-Bold',
    fontSize: 24,
    color: 'white',
    textAlign: 'center',
    marginBottom: 10,
  },
  createAccountText: {
    fontFamily: 'Oswald-Regular',
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
  },
  signUpButton: {
    borderColor: 'white',
    borderWidth: 1,
  },
  errorText: {
    color: colors.error,
    textAlign: 'center',
    marginBottom: 10,
  },
  decorHeart1: {
    position: 'absolute',
    top: 50,
    left: 30,
  },
  decorHeart2: {
    position: 'absolute',
    bottom: 100,
    right: 40,
  },
  decorBlob1: {
    position: 'absolute',
    top: 100,
    right: 20,
    opacity: 0.5,
  },
  decorWave: {
    position: 'absolute',
    bottom: 0,
    opacity: 0.3,
  },
  rightDecorContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  rightDecorItem: {
    position: 'absolute',
  },
  rightHeart1: {
    top: 20,
    right: 20,
  },
  rightHeart2: {
    bottom: 40,
    left: 20,
  },
  rightBlob: {
    top: '50%',
    right: '40%',
  },
});

export default LoginScreen;