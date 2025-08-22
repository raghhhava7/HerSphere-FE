import { DefaultTheme } from 'react-native-paper';

// Define our custom color palette with sweet, clean colors
export const colors = {
  primary: '#4A90E2', // Beautiful blue
  secondary: '#7ED321', // Fresh green
  accent: '#50E3C2', // Mint green
  background: '#F8FAFB',
  surface: '#FFFFFF',
  text: '#2C3E50',
  error: '#E74C3C',
  success: '#27AE60', // Green for success messages
  disabled: '#BDC3C7',
  placeholder: '#95A5A6',
  backdrop: 'rgba(0, 0, 0, 0.5)',
  notification: '#4A90E2',
  // Additional sweet clean colors
  lightBlue: '#E8F4FD',
  paleGreen: '#E8F8F5',
  softMint: '#E0F7FA',
  softLavender: '#F3E5F5',
  cream: '#FFF9E6',
  // Additional colors for health analytics charts
  chartBlue: '#3498DB',
  chartGreen: '#2ECC71',
  chartOrange: '#F39C12',
  chartPurple: '#9B59B6',
  warning: '#F39C12',
  gradient: {
    start: '#4A90E2',
    end: '#50E3C2',
  },
};

// Define font configuration for MD2 (legacy)
export const fonts = {
  regular: {
    fontFamily: 'Oswald-Regular',
    fontWeight: 'normal',
  },
  medium: {
    fontFamily: 'Oswald-Medium',
    fontWeight: '500',
  },
  light: {
    fontFamily: 'Oswald-Light',
    fontWeight: '300',
  },
  thin: {
    fontFamily: 'Oswald-ExtraLight',
    fontWeight: '100',
  },
  bold: {
    fontFamily: 'Oswald-Bold',
    fontWeight: 'bold',
  },
  special: {
    fontFamily: 'SpecialGothicExpandedOne-Regular',
    fontWeight: 'normal',
  },
};

// Define MD3 typography variants
export const md3FontConfig = {
  displayLarge: {
    fontFamily: 'Oswald-Regular',
    fontSize: 57,
    fontWeight: '400',
    letterSpacing: 0,
    lineHeight: 64,
  },
  displayMedium: {
    fontFamily: 'Oswald-Regular',
    fontSize: 45,
    fontWeight: '400',
    letterSpacing: 0,
    lineHeight: 52,
  },
  displaySmall: {
    fontFamily: 'Oswald-Regular',
    fontSize: 36,
    fontWeight: '400',
    letterSpacing: 0,
    lineHeight: 44,
  },
  headlineLarge: {
    fontFamily: 'Oswald-Regular',
    fontSize: 32,
    fontWeight: '400',
    letterSpacing: 0,
    lineHeight: 40,
  },
  headlineMedium: {
    fontFamily: 'Oswald-Regular',
    fontSize: 28,
    fontWeight: '400',
    letterSpacing: 0,
    lineHeight: 36,
  },
  headlineSmall: {
    fontFamily: 'Oswald-Regular',
    fontSize: 24,
    fontWeight: '400',
    letterSpacing: 0,
    lineHeight: 32,
  },
  titleLarge: {
    fontFamily: 'Oswald-Medium',
    fontSize: 22,
    fontWeight: '500',
    letterSpacing: 0,
    lineHeight: 28,
  },
  titleMedium: {
    fontFamily: 'Oswald-Medium',
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 0.15,
    lineHeight: 24,
  },
  titleSmall: {
    fontFamily: 'Oswald-Medium',
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 0.1,
    lineHeight: 20,
  },
  bodyLarge: {
    fontFamily: 'Oswald-Regular',
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: 0.15,
    lineHeight: 24,
  },
  bodyMedium: {
    fontFamily: 'Oswald-Regular',
    fontSize: 14,
    fontWeight: '400',
    letterSpacing: 0.25,
    lineHeight: 20,
  },
  bodySmall: {
    fontFamily: 'Oswald-Regular',
    fontSize: 12,
    fontWeight: '400',
    letterSpacing: 0.4,
    lineHeight: 16,
  },
  labelLarge: {
    fontFamily: 'Oswald-Medium',
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 0.1,
    lineHeight: 20,
  },
  labelMedium: {
    fontFamily: 'Oswald-Medium',
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.5,
    lineHeight: 16,
  },
  labelSmall: {
    fontFamily: 'Oswald-Medium',
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.5,
    lineHeight: 16,
  },
};

// Create our custom theme by extending the default theme
export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    accent: colors.accent,
    background: colors.background,
    surface: colors.surface,
    text: colors.text,
    error: colors.error,
    disabled: colors.disabled,
    placeholder: colors.placeholder,
    backdrop: colors.backdrop,
    notification: colors.notification,
    secondary: colors.secondary,
  },
  fonts: md3FontConfig, // Use MD3 typography variants
  roundness: 15,
  version: 3, // Explicitly set to MD3
};

// Common styles that can be reused across components
export const commonStyles = {
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  roundedButton: {
    borderRadius: 25,
    paddingVertical: 12,
  },
  inputField: {
    borderRadius: 25,
    backgroundColor: colors.background,
    marginVertical: 8,
  },
};