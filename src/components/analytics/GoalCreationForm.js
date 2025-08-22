import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { 
  Text, 
  TextInput, 
  Button, 
  SegmentedButtons, 
  Surface,
  Chip,
  HelperText
} from 'react-native-paper';
import { colors, commonStyles } from '../../utils/theme';

const GOAL_TYPES = [
  { value: 'health', label: 'Health', icon: 'heart' },
  { value: 'education', label: 'Education', icon: 'school' },
  { value: 'personal', label: 'Personal', icon: 'account' },
];

const HEALTH_METRICS = [
  { id: 'water_intake', label: 'Water Intake (ml)', unit: 'ml', defaultTarget: 2000 },
  { id: 'exercise_sessions', label: 'Exercise Sessions', unit: 'sessions', defaultTarget: 4 },
  { id: 'steps', label: 'Daily Steps', unit: 'steps', defaultTarget: 10000 },
  { id: 'sleep_hours', label: 'Sleep Hours', unit: 'hours', defaultTarget: 8 },
  { id: 'meditation_minutes', label: 'Meditation Minutes', unit: 'minutes', defaultTarget: 20 },
];

const EDUCATION_METRICS = [
  { id: 'study_hours', label: 'Study Hours', unit: 'hours', defaultTarget: 5 },
  { id: 'completion_rate', label: 'Completion Rate', unit: '%', defaultTarget: 90 },
  { id: 'tasks_completed', label: 'Tasks Completed', unit: 'tasks', defaultTarget: 10 },
  { id: 'reading_pages', label: 'Reading Pages', unit: 'pages', defaultTarget: 50 },
];

const PERSONAL_METRICS = [
  { id: 'habit_streak', label: 'Habit Streak', unit: 'days', defaultTarget: 30 },
  { id: 'productivity_score', label: 'Productivity Score', unit: 'points', defaultTarget: 80 },
];

const GoalCreationForm = ({ onSubmit, onCancel, initialData = null }) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    type: initialData?.type || 'health',
    metric: initialData?.metric || '',
    target: initialData?.target?.toString() || '',
    deadline: initialData?.deadline ? new Date(initialData.deadline) : new Date(),
    reminderEnabled: initialData?.reminderEnabled || false,
    ...initialData
  });

  const [errors, setErrors] = useState({});
  const [showDatePicker, setShowDatePicker] = useState(false);

  const getMetricsForType = (type) => {
    switch (type) {
      case 'health':
        return HEALTH_METRICS;
      case 'education':
        return EDUCATION_METRICS;
      case 'personal':
        return PERSONAL_METRICS;
      default:
        return [];
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Goal title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Goal description is required';
    }

    if (!formData.metric) {
      newErrors.metric = 'Please select a metric to track';
    }

    if (!formData.target || isNaN(parseFloat(formData.target)) || parseFloat(formData.target) <= 0) {
      newErrors.target = 'Please enter a valid target value';
    }

    if (formData.deadline <= new Date()) {
      newErrors.deadline = 'Deadline must be in the future';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      const goalData = {
        ...formData,
        target: parseFloat(formData.target),
        deadline: formData.deadline.toISOString(),
      };
      onSubmit(goalData);
    }
  };

  const handleTypeChange = (newType) => {
    setFormData(prev => ({
      ...prev,
      type: newType,
      metric: '', // Reset metric when type changes
      target: '', // Reset target when type changes
    }));
  };

  const handleMetricSelect = (metric) => {
    const selectedMetric = getMetricsForType(formData.type).find(m => m.id === metric);
    setFormData(prev => ({
      ...prev,
      metric,
      target: selectedMetric?.defaultTarget?.toString() || '',
    }));
  };

  const selectedMetricData = getMetricsForType(formData.type).find(m => m.id === formData.metric);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Surface style={styles.formContainer}>
        {/* Goal Title */}
        <View style={styles.inputGroup}>
          <Text variant="titleMedium" style={styles.inputLabel}>
            Goal Title
          </Text>
          <TextInput
            mode="outlined"
            value={formData.title}
            onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
            placeholder="Enter a descriptive goal title"
            error={!!errors.title}
            style={styles.textInput}
          />
          {errors.title && (
            <HelperText type="error" visible={!!errors.title}>
              {errors.title}
            </HelperText>
          )}
        </View>

        {/* Goal Description */}
        <View style={styles.inputGroup}>
          <Text variant="titleMedium" style={styles.inputLabel}>
            Description
          </Text>
          <TextInput
            mode="outlined"
            value={formData.description}
            onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
            placeholder="Describe what you want to achieve"
            multiline
            numberOfLines={3}
            error={!!errors.description}
            style={styles.textInput}
          />
          {errors.description && (
            <HelperText type="error" visible={!!errors.description}>
              {errors.description}
            </HelperText>
          )}
        </View>

        {/* Goal Type */}
        <View style={styles.inputGroup}>
          <Text variant="titleMedium" style={styles.inputLabel}>
            Goal Category
          </Text>
          <SegmentedButtons
            value={formData.type}
            onValueChange={handleTypeChange}
            buttons={GOAL_TYPES.map(type => ({
              value: type.value,
              label: type.label,
              icon: type.icon,
            }))}
            style={styles.segmentedButtons}
          />
        </View>

        {/* Metric Selection */}
        <View style={styles.inputGroup}>
          <Text variant="titleMedium" style={styles.inputLabel}>
            What to Track
          </Text>
          <View style={styles.chipContainer}>
            {getMetricsForType(formData.type).map((metric) => (
              <Chip
                key={metric.id}
                selected={formData.metric === metric.id}
                onPress={() => handleMetricSelect(metric.id)}
                style={[
                  styles.metricChip,
                  formData.metric === metric.id && styles.selectedChip
                ]}
                textStyle={[
                  styles.chipText,
                  formData.metric === metric.id && styles.selectedChipText
                ]}
              >
                {metric.label}
              </Chip>
            ))}
          </View>
          {errors.metric && (
            <HelperText type="error" visible={!!errors.metric}>
              {errors.metric}
            </HelperText>
          )}
        </View>

        {/* Target Value */}
        {formData.metric && (
          <View style={styles.inputGroup}>
            <Text variant="titleMedium" style={styles.inputLabel}>
              Target Value
            </Text>
            <View style={styles.targetInputContainer}>
              <TextInput
                mode="outlined"
                value={formData.target}
                onChangeText={(text) => setFormData(prev => ({ ...prev, target: text }))}
                placeholder="Enter target value"
                keyboardType="numeric"
                error={!!errors.target}
                style={[styles.textInput, styles.targetInput]}
              />
              {selectedMetricData && (
                <Text variant="bodyLarge" style={styles.unitLabel}>
                  {selectedMetricData.unit}
                </Text>
              )}
            </View>
            {errors.target && (
              <HelperText type="error" visible={!!errors.target}>
                {errors.target}
              </HelperText>
            )}
          </View>
        )}

        {/* Deadline */}
        <View style={styles.inputGroup}>
          <Text variant="titleMedium" style={styles.inputLabel}>
            Deadline
          </Text>
          <Button
            mode="outlined"
            onPress={() => setShowDatePicker(true)}
            icon="calendar"
            style={styles.dateButton}
            contentStyle={styles.dateButtonContent}
          >
            {formData.deadline.toLocaleDateString()}
          </Button>
          {errors.deadline && (
            <HelperText type="error" visible={!!errors.deadline}>
              {errors.deadline}
            </HelperText>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <Button
            mode="outlined"
            onPress={onCancel}
            style={[styles.actionButton, styles.cancelButton]}
          >
            Cancel
          </Button>
          <Button
            mode="contained"
            onPress={handleSubmit}
            style={[styles.actionButton, styles.submitButton]}
          >
            {initialData ? 'Update Goal' : 'Create Goal'}
          </Button>
        </View>
      </Surface>

      {/* Simple date display - DatePickerModal not available in react-native-paper */}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  formContainer: {
    padding: 20,
    backgroundColor: colors.surface,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    color: colors.text,
    fontWeight: '500',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: colors.background,
  },
  segmentedButtons: {
    backgroundColor: colors.background,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metricChip: {
    backgroundColor: colors.background,
    borderColor: colors.outline,
    borderWidth: 1,
  },
  selectedChip: {
    backgroundColor: colors.primary,
  },
  chipText: {
    color: colors.text,
  },
  selectedChipText: {
    color: colors.background,
  },
  targetInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  targetInput: {
    flex: 1,
  },
  unitLabel: {
    color: colors.text,
    fontWeight: '500',
    minWidth: 60,
  },
  dateButton: {
    borderColor: colors.outline,
  },
  dateButtonContent: {
    justifyContent: 'flex-start',
    paddingVertical: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
  },
  cancelButton: {
    borderColor: colors.outline,
  },
  submitButton: {
    backgroundColor: colors.primary,
  },
});

export default GoalCreationForm;