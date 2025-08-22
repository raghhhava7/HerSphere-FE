import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

// Components
import AuthCard from '../../components/Auth/AuthCard';
import FormInput from '../../components/Inputs/FormInput';
import FormButton from '../../components/Buttons/FormButton';
import AuthLoadingOverlay from '../../components/AuthLoadingOverlay';
import { HeartShape, WavyShape, BlobShape } from '../../components/LoveDecor';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { validateSignupForm } from '../../utils/validators';
import { colors, commonStyles } from '../../utils/theme';
import { ROUTES } from '../../utils/constants';

const { width, height } = Dimensions.get('window');

const SignupScreen = () => {
  const navigation = useNavigation();
  const { signup, loading } = useAuth();
  const { showSuccess, showError } = useToast();
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  
  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user types
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleSignup = async () => {
    const validation = validateSignupForm(formData);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      // Show validation error toast
      const firstError = Object.values(validation.errors)[0];
      if (firstError) {
        showError(firstError);
      }
      return;
    }
    
    const result = await signup(formData.username, formData.email, formData.password);
    
    if (result.success) {
      // Show success message with celebration
      showSuccess('🎉 Account created successfully! Welcome aboard!');
      
      // Clear form data
      setFormData({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
      });
      
      // Clear any previous errors
      setErrors({});
      
      // The navigation to dashboard will happen automatically due to the isAuthenticated state change
    } else {
      // Show error message
      setErrors({ general: result.error });
      showError(result.error || 'Failed to create account. Please try again.');
      console.log('Signup error:', result.error);
    }
  };

  const navigateToLogin = () => {
    navigation.navigate(ROUTES.AUTH.LOGIN);
  };

  const navigateBack = () => {
    navigation.navigate(ROUTES.AUTH.LANDING);
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[colors.gradient.end, colors.gradient.start]}
        style={styles.gradientContainer}
      >
        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={navigateBack}>
          <Ionicons name="arrow-back" size={24} color="white" />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
        {/* Decorative elements */}
        <HeartShape size={40} color={colors.lightPink} style={styles.decorHeart1} />
        <HeartShape size={30} color={colors.paleBlue} style={styles.decorHeart2} />
        <BlobShape size={120} color={colors.softPurple} style={styles.decorBlob1} />
        <WavyShape width={width} height={80} color={colors.softGreen} style={styles.decorWave} />
        
        <AuthCard>
          {/* Left side - Sign In */}
          <View style={styles.leftContainer}>
            <Text style={styles.welcomeTitle}>Welcome!</Text>
            <Text style={styles.welcomeText}>
              Already have an account? Sign in to continue your journey...
            </Text>
            
            {/* Decorative elements */}
            <View style={styles.leftDecorContainer}>
              <HeartShape size={20} color="white" style={styles.leftDecorItem} />
              <BlobShape size={30} color="rgba(255,255,255,0.3)" style={styles.leftDecorItem} />
            </View>
            
            <FormButton
              title="Sign In"
              onPress={navigateToLogin}
              mode="outlined"
              textColor="white"
              style={styles.signInButton}
            />
          </View>
          
          {/* Right side - Create Account */}
          <View style={styles.rightContainer}>
            <Text style={styles.title}>Create Account</Text>
            
            {/* Decorative elements instead of social icons */}
            <View style={styles.decorContainer}>
              <HeartShape size={24} color={colors.primary} />
              <BlobShape size={40} color={colors.softPurple} />
              <WavyShape width={40} height={20} color={colors.paleBlue} />
            </View>
            
            <Text style={styles.orText}>Sign up with your email</Text>
            
            {errors.general && <Text style={styles.errorText}>{errors.general}</Text>}
            
            <FormInput
              label="Username"
              value={formData.username}
              onChangeText={(text) => handleChange('username', text)}
              placeholder="Username"
              error={errors.username}
            />
            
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
            
            <FormInput
              label="Confirm Password"
              value={formData.confirmPassword}
              onChangeText={(text) => handleChange('confirmPassword', text)}
              placeholder="Confirm Password"
              secureTextEntry
              error={errors.confirmPassword}
            />
            
            <FormButton
              title="Create Account"
              onPress={handleSignup}
              loading={loading}
              disabled={loading}
              style={styles.signUpButton}
            />
          </View>
        </AuthCard>
      </ScrollView>
      
        {/* Loading Overlay */}
        <AuthLoadingOverlay 
          visible={loading} 
          message="Creating your account..." 
        />
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradientContainer: {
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
    color: 'white',
    fontWeight: '600',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  leftContainer: {
    flex: 2,
    padding: 20,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rightContainer: {
    flex: 3,
    padding: 20,
    backgroundColor: colors.background,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 10,
  },
  welcomeText: {
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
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
  signInButton: {
    borderColor: 'white',
    borderWidth: 1,
  },
  signUpButton: {
    marginTop: 10,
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
  leftDecorContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  leftDecorItem: {
    position: 'absolute',
  },
});

export default SignupScreen;