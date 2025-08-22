import React from 'react';
import { StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import { colors, commonStyles } from '../../utils/theme';

const FormButton = ({
  mode = 'contained',
  onPress,
  title,
  loading = false,
  disabled = false,
  color = colors.primary,
  textColor,
  style = {},
  labelStyle = {},
  ...props
}) => {
  return (
    <Button
      mode={mode}
      onPress={onPress}
      loading={loading}
      disabled={disabled}
      buttonColor={mode === 'contained' ? color : undefined}
      textColor={textColor || (mode === 'contained' ? 'white' : color)}
      style={[styles.button, style]}
      labelStyle={[styles.label, labelStyle]}
      {...props}
    >
      {title}
    </Button>
  );
};

const styles = StyleSheet.create({
  button: {
    ...commonStyles.roundedButton,
    marginVertical: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default FormButton;