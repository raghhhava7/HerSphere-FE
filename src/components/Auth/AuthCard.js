import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Surface } from 'react-native-paper';
import { colors, commonStyles } from '../../utils/theme';

const { width } = Dimensions.get('window');

const AuthCard = ({ children, style }) => {
  return (
    <Surface style={[styles.card, commonStyles.shadow, style]}>
      {children}
    </Surface>
  );
};

const styles = StyleSheet.create({
  card: {
    width: width * 0.9,
    maxWidth: 500,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: colors.background,
    flexDirection: 'row',
  },
});

export default AuthCard;