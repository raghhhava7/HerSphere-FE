import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';
import { Button, Card, TextInput, Chip, FAB } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { colors, commonStyles } from '../../utils/theme';

const SubjectUnitScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  
  const [subjects] = useState([
    {
      id: 1,
      name: 'MICROECONOMIC THEORY AND ANALYSIS-I',
      code: 'ECO525',
      units: 6,
      completed: 0,
      color: '#2E7D32',
    },
    {
      id: 2,
      name: 'MACROECONOMIC THEORY AND ANALYSIS-I',
      code: 'ECO526',
      units: 6,
      completed: 0,
      color: '#1976D2',
    },
    {
      id: 3,
      name: 'ECONOMIC THOUGHT',
      code: 'ECO527',
      units: 6,
      completed: 0,
      color: '#7B1FA2',
    },
    {
      id: 4,
      name: 'FUNDAMENTALS OF RESEARCH',
      code: 'GEN530',
      units: 6,
      completed: 0,
      color: '#F57C00',
    },
    {
      id: 5,
      name: 'CAREER PLANNING',
      code: 'MGN500M',
      units: 6,
      completed: 0,
      color: '#D32F2F',
    },
    {
      id: 6,
      name: 'STATISTICAL METHODS IN ECONOMICS',
      code: 'QTT502',
      units: 6,
      completed: 0,
      color: '#388E3C',
    },
  ]);

  // Removed add subject functionality as requested

  const handleSubjectPress = (subject) => {
    navigation.navigate('SubjectDetail', {
      subjectCode: subject.code,
    });
  };

  const renderSubjectCard = ({ item }) => {
    const progress = item.completed / item.units;
    
    return (
      <Card 
        style={[styles.subjectCard, { borderLeftColor: item.color }]}
        onPress={() => handleSubjectPress(item)}
      >
        <Card.Content>
          <View style={styles.subjectHeader}>
            <View style={styles.subjectInfo}>
              <Text style={styles.subjectName}>{item.name}</Text>
              <Text style={styles.subjectCode}>{item.code}</Text>
            </View>
            <Chip 
              mode="outlined" 
              style={[styles.progressChip, { borderColor: item.color }]}
            >
              {Math.round(progress * 100)}%
            </Chip>
          </View>
          
          <View style={styles.unitsContainer}>
            <Text style={styles.unitsText}>
              {item.completed} / {item.units} units completed
            </Text>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { 
                    width: `${progress * 100}%`,
                    backgroundColor: item.color 
                  }
                ]} 
              />
            </View>
          </View>
          
          <Button
            mode="outlined"
            onPress={() => handleSubjectPress(item)}
            style={styles.viewButton}
            compact
          >
            View Units
          </Button>
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <Text style={styles.title}>Subjects & Units</Text>
        <Text style={styles.subtitle}>
          Manage your academic progress, {user?.username}!
        </Text>



        <View style={styles.subjectsSection}>
          <Text style={styles.sectionTitle}>Your Subjects</Text>
          <FlatList
            data={subjects}
            renderItem={renderSubjectCard}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
          />
        </View>

        <Card style={styles.statsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Academic Overview</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{subjects.length}</Text>
                <Text style={styles.statLabel}>Active Subjects</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {subjects.reduce((sum, s) => sum + s.completed, 0)}
                </Text>
                <Text style={styles.statLabel}>Units Completed</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {Math.round(
                    (subjects.reduce((sum, s) => sum + s.completed, 0) /
                     subjects.reduce((sum, s) => sum + s.units, 0)) * 100
                  )}%
                </Text>
                <Text style={styles.statLabel}>Overall Progress</Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
    fontFamily: 'Oswald-Bold',
  },
  subtitle: {
    fontSize: 16,
    color: colors.placeholder,
    marginBottom: 24,
    fontFamily: 'Oswald-Regular',
  },
  addSubjectCard: {
    marginBottom: 24,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 16,
    fontFamily: 'Oswald-Medium',
  },
  input: {
    marginBottom: 16,
  },
  addButton: {
    marginTop: 8,
  },
  subjectsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
    fontFamily: 'Oswald-Medium',
  },
  subjectCard: {
    marginBottom: 12,
    backgroundColor: colors.surface,
    borderLeftWidth: 4,
    ...commonStyles.shadow,
  },
  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  subjectInfo: {
    flex: 1,
  },
  subjectName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Medium',
  },
  subjectCode: {
    fontSize: 14,
    color: colors.placeholder,
    fontFamily: 'Oswald-Regular',
  },
  progressChip: {
    backgroundColor: 'transparent',
  },
  unitsContainer: {
    marginTop: 8,
  },
  unitsText: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 8,
    fontFamily: 'Oswald-Regular',
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  viewButton: {
    marginTop: 8,
    borderColor: colors.primary,
  },
  statsCard: {
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    fontFamily: 'Oswald-Bold',
  },
  statLabel: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
    fontFamily: 'Oswald-Regular',
  },
});

export default SubjectUnitScreen;