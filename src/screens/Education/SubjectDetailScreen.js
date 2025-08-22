import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';
import { Button, Card, ProgressBar, Chip } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { colors, commonStyles } from '../../utils/theme';

// Subject data with units
const SUBJECTS_DATA = {
  ECO525: {
    name: 'MICROECONOMIC THEORY AND ANALYSIS-I',
    code: 'ECO525',
    color: '#2E7D32',
    units: [
      { id: 1, name: 'Introduction to Microeconomics; Demand and Supply Analysis', completed: false, tasks: 0 },
      { id: 2, name: 'Utility Analysis; Revealed Preference Theory', completed: false, tasks: 0 },
      { id: 3, name: 'Production Function', completed: false, tasks: 0 },
      { id: 4, name: 'Cost Analysis and Estimation; Market Structure - Perfect Competition', completed: false, tasks: 0 },
      { id: 5, name: 'Monopoly and Monopolistic Competition', completed: false, tasks: 0 },
      { id: 6, name: 'Oligopoly', completed: false, tasks: 0 },
    ]
  },
  ECO526: {
    name: 'MACROECONOMIC THEORY AND ANALYSIS-I',
    code: 'ECO526',
    color: '#1976D2',
    units: [
      { id: 1, name: 'Introduction to Macroeconomics; Circular Flow of Income', completed: false, tasks: 0 },
      { id: 2, name: 'National Income', completed: false, tasks: 0 },
      { id: 3, name: 'Theories of Income, Output and Employment', completed: false, tasks: 0 },
      { id: 4, name: 'Consumption Function; Income-Consumption Relationship', completed: false, tasks: 0 },
      { id: 5, name: 'General Equilibrium of Economy', completed: false, tasks: 0 },
      { id: 6, name: 'Demand for Money', completed: false, tasks: 0 },
    ]
  },
  ECO527: {
    name: 'ECONOMIC THOUGHT',
    code: 'ECO527',
    color: '#7B1FA2',
    units: [
      { id: 1, name: 'Introduction; Economic thought of Plato and Aristotle; Mercantilism; Physiocracy', completed: false, tasks: 0 },
      { id: 2, name: 'Classical Period (Adam Smith, Ricardo, Malthus, Mill)', completed: false, tasks: 0 },
      { id: 3, name: 'Marginalists Revolution', completed: false, tasks: 0 },
      { id: 4, name: 'Keynesian Period', completed: false, tasks: 0 },
      { id: 5, name: 'Neoclassical Welfare Economics', completed: false, tasks: 0 },
      { id: 6, name: 'Indian Economic Thought', completed: false, tasks: 0 },
    ]
  },
  GEN530: {
    name: 'FUNDAMENTALS OF RESEARCH',
    code: 'GEN530',
    color: '#F57C00',
    units: [
      { id: 1, name: 'Foundation of Research; Types of Research and Research Process', completed: false, tasks: 0 },
      { id: 2, name: 'Problem Identification and Formulation', completed: false, tasks: 0 },
      { id: 3, name: 'Qualitative and Quantitative Research; Measurement Concepts', completed: false, tasks: 0 },
      { id: 4, name: 'Interpretation of Data and Paper Writing; Research Funding and Scholarships', completed: false, tasks: 0 },
      { id: 5, name: 'Research and Publication Ethics, IPR and Scholarly Publishing', completed: false, tasks: 0 },
      { id: 6, name: 'Soft Computing and Research Applications', completed: false, tasks: 0 },
    ]
  },
  MGN500M: {
    name: 'CAREER PLANNING',
    code: 'MGN500M',
    color: '#D32F2F',
    units: [
      { id: 1, name: 'Overview of Discipline, Program and Career Planning', completed: false, tasks: 0 },
      { id: 2, name: 'Edu Revolution (MOOCs, Projects, Internships, Competitions)', completed: false, tasks: 0 },
      { id: 3, name: 'Market Research and Identifying Functional Roles', completed: false, tasks: 0 },
      { id: 4, name: 'Certifications and Competitions', completed: false, tasks: 0 },
      { id: 5, name: 'Networking', completed: false, tasks: 0 },
      { id: 6, name: 'Defining Career Goals and Making Choices', completed: false, tasks: 0 },
    ]
  },
  QTT502: {
    name: 'STATISTICAL METHODS IN ECONOMICS',
    code: 'QTT502',
    color: '#388E3C',
    units: [
      { id: 1, name: 'Scope of Statistics; Data Classification and Presentation', completed: false, tasks: 0 },
      { id: 2, name: 'Measures of Central Tendency and Dispersion', completed: false, tasks: 0 },
      { id: 3, name: 'Correlation and Regression Analysis', completed: false, tasks: 0 },
      { id: 4, name: 'Time Series Analysis', completed: false, tasks: 0 },
      { id: 5, name: 'Hypothesis Testing', completed: false, tasks: 0 },
      { id: 6, name: 'Chi-square Test', completed: false, tasks: 0 },
    ]
  },
};

const SubjectDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const { showSuccess, showInfo } = useToast();
  
  const { subjectCode } = route.params;
  const subject = SUBJECTS_DATA[subjectCode];
  
  const [units, setUnits] = useState(subject.units);

  const handleUnitPress = (unit) => {
    navigation.navigate('UnitDetail', {
      subjectCode,
      unitId: unit.id,
      unitName: unit.name,
      subjectName: subject.name,
      subjectColor: subject.color,
    });
  };

  const toggleUnitCompletion = (unitId) => {
    setUnits(prevUnits => 
      prevUnits.map(unit => 
        unit.id === unitId 
          ? { ...unit, completed: !unit.completed }
          : unit
      )
    );
    
    const unit = units.find(u => u.id === unitId);
    if (!unit.completed) {
      showSuccess(`Unit "${unit.name}" marked as completed! 🎉`);
    } else {
      showInfo(`Unit "${unit.name}" marked as incomplete.`);
    }
  };

  const completedUnits = units.filter(unit => unit.completed).length;
  const progress = completedUnits / units.length;

  const renderUnitCard = ({ item }) => (
    <Card 
      style={[styles.unitCard, { borderLeftColor: subject.color }]}
      onPress={() => handleUnitPress(item)}
    >
      <Card.Content>
        <View style={styles.unitHeader}>
          <View style={styles.unitInfo}>
            <Text style={styles.unitTitle}>Unit {item.id}</Text>
            <Text style={styles.unitName}>{item.name}</Text>
          </View>
          <View style={styles.unitActions}>
            <Chip 
              mode={item.completed ? 'flat' : 'outlined'}
              style={[
                styles.statusChip,
                item.completed && { backgroundColor: subject.color }
              ]}
              textStyle={item.completed && { color: 'white' }}
              onPress={() => toggleUnitCompletion(item.id)}
            >
              {item.completed ? 'Completed' : 'Pending'}
            </Chip>
          </View>
        </View>
        
        <View style={styles.unitFooter}>
          <Text style={styles.tasksText}>{item.tasks} tasks</Text>
          <Button
            mode="outlined"
            compact
            onPress={() => handleUnitPress(item)}
            style={styles.viewButton}
          >
            View Details
          </Button>
        </View>
      </Card.Content>
    </Card>
  );

  if (!subject) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Subject not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Card style={[styles.headerCard, { backgroundColor: subject.color }]}>
          <Card.Content>
            <Text style={styles.subjectCode}>{subject.code}</Text>
            <Text style={styles.subjectName}>{subject.name}</Text>
            
            <View style={styles.progressContainer}>
              <Text style={styles.progressText}>
                {completedUnits} / {units.length} units completed
              </Text>
              <ProgressBar 
                progress={progress} 
                color="white"
                style={styles.progressBar}
              />
              <Text style={styles.progressPercentage}>
                {Math.round(progress * 100)}% Complete
              </Text>
            </View>
          </Card.Content>
        </Card>

        <View style={styles.unitsSection}>
          <Text style={styles.sectionTitle}>Course Units</Text>
          <FlatList
            data={units}
            renderItem={renderUnitCard}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
          />
        </View>

        <Card style={styles.actionsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Quick Actions</Text>
            <View style={styles.actionsRow}>
              <Button
                mode="contained"
                onPress={() => showInfo('Study materials feature coming soon! 📚')}
                style={styles.actionButton}
                icon="book-open"
              >
                Study Materials
              </Button>
              <Button
                mode="outlined"
                onPress={() => showInfo('Notes feature coming soon! 📝')}
                style={styles.actionButton}
                icon="note-text"
              >
                My Notes
              </Button>
            </View>
          </Card.Content>
        </Card>
      </View>
    </ScrollView>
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
  headerCard: {
    marginBottom: 24,
    ...commonStyles.shadow,
  },
  subjectCode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    opacity: 0.9,
    fontFamily: 'Oswald-Medium',
  },
  subjectName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 20,
    fontFamily: 'Oswald-Bold',
  },
  progressContainer: {
    alignItems: 'center',
  },
  progressText: {
    fontSize: 16,
    color: 'white',
    marginBottom: 8,
    fontFamily: 'Oswald-Regular',
  },
  progressBar: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginBottom: 8,
  },
  progressPercentage: {
    fontSize: 14,
    color: 'white',
    opacity: 0.9,
    fontFamily: 'Oswald-Medium',
  },
  unitsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
    fontFamily: 'Oswald-Medium',
  },
  unitCard: {
    marginBottom: 12,
    backgroundColor: colors.surface,
    borderLeftWidth: 4,
    ...commonStyles.shadow,
  },
  unitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  unitInfo: {
    flex: 1,
    marginRight: 12,
  },
  unitTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 4,
    fontFamily: 'Oswald-Medium',
  },
  unitName: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 22,
    fontFamily: 'Oswald-Regular',
  },
  unitActions: {
    alignItems: 'flex-end',
  },
  statusChip: {
    backgroundColor: 'transparent',
  },
  unitFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tasksText: {
    fontSize: 12,
    color: colors.placeholder,
    fontFamily: 'Oswald-Regular',
  },
  viewButton: {
    borderColor: colors.primary,
  },
  actionsCard: {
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
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  errorText: {
    fontSize: 18,
    color: colors.error,
    fontFamily: 'Oswald-Regular',
  },
});

export default SubjectDetailScreen;