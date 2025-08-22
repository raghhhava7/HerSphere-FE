import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';
import { Button, Card, TextInput, FAB, Dialog, Portal, Chip, Searchbar } from 'react-native-paper';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { colors, commonStyles } from '../../utils/theme';

const NotesResourcesScreen = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  
  const [notes, setNotes] = useState([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteSubject, setNewNoteSubject] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const subjects = ['ECO525', 'ECO526', 'ECO527', 'GEN530', 'MGN500M', 'QTT502', 'General'];

  const handleAddNote = () => {
    if (!newNoteTitle.trim() || !newNoteContent.trim()) {
      showError('Please enter both title and content for the note');
      return;
    }

    const newNote = {
      id: Date.now(),
      title: newNoteTitle.trim(),
      content: newNoteContent.trim(),
      subject: newNoteSubject || 'General',
      date: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    setNotes(prevNotes => [newNote, ...prevNotes]);
    setNewNoteTitle('');
    setNewNoteContent('');
    setNewNoteSubject('');
    setShowAddDialog(false);
    
    showSuccess(`Note "${newNote.title}" added successfully! 📝`);
  };

  const deleteNote = (noteId) => {
    setNotes(prevNotes => prevNotes.filter(note => note.id !== noteId));
    showSuccess('Note deleted successfully');
  };

  const getSubjectColor = (subject) => {
    const colors = {
      'ECO525': '#2E7D32',
      'ECO526': '#1976D2',
      'ECO527': '#7B1FA2',
      'GEN530': '#F57C00',
      'MGN500M': '#D32F2F',
      'QTT502': '#388E3C',
      'General': '#757575'
    };
    return colors[subject] || colors.General;
  };

  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderNoteCard = ({ item }) => (
    <Card style={styles.noteCard}>
      <Card.Content>
        <View style={styles.noteHeader}>
          <View style={styles.noteInfo}>
            <Text style={styles.noteTitle}>{item.title}</Text>
            <Text style={styles.noteDate}>
              {new Date(item.date).toLocaleDateString()} at {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
          <View style={styles.noteActions}>
            <Chip 
              mode="outlined" 
              style={[styles.subjectChip, { borderColor: getSubjectColor(item.subject) }]}
              textStyle={{ color: getSubjectColor(item.subject) }}
            >
              {item.subject}
            </Chip>
            <Button
              mode="text"
              onPress={() => deleteNote(item.id)}
              textColor={colors.error}
              compact
            >
              Delete
            </Button>
          </View>
        </View>
        
        <Text style={styles.noteContent} numberOfLines={3}>
          {item.content}
        </Text>
        
        <Button
          mode="outlined"
          onPress={() => showSuccess('Full note view coming soon! 📖')}
          style={styles.viewButton}
          compact
        >
          View Full Note
        </Button>
      </Card.Content>
    </Card>
  );

  const notesBySubject = subjects.reduce((acc, subject) => {
    acc[subject] = notes.filter(note => note.subject === subject).length;
    return acc;
  }, {});

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <Text style={styles.title}>Notes & Resources</Text>
        <Text style={styles.subtitle}>
          Organize your study notes and resources, {user?.username}! 📝
        </Text>

        <Card style={styles.statsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Notes Overview</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{notes.length}</Text>
                <Text style={styles.statLabel}>Total Notes</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {notes.filter(note => {
                    const noteDate = new Date(note.date);
                    const today = new Date();
                    return noteDate.toDateString() === today.toDateString();
                  }).length}
                </Text>
                <Text style={styles.statLabel}>Today's Notes</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {Object.keys(notesBySubject).filter(subject => notesBySubject[subject] > 0).length}
                </Text>
                <Text style={styles.statLabel}>Subjects</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {notes.filter(note => {
                    const noteDate = new Date(note.date);
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return noteDate >= weekAgo;
                  }).length}
                </Text>
                <Text style={styles.statLabel}>This Week</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.subjectStatsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Notes by Subject</Text>
            <View style={styles.subjectGrid}>
              {subjects.map(subject => (
                <View key={subject} style={styles.subjectItem}>
                  <Text style={[styles.subjectCode, { color: getSubjectColor(subject) }]}>
                    {subject}
                  </Text>
                  <Text style={styles.subjectCount}>
                    {notesBySubject[subject]} notes
                  </Text>
                </View>
              ))}
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.searchCard}>
          <Card.Content>
            <Searchbar
              placeholder="Search notes..."
              onChangeText={setSearchQuery}
              value={searchQuery}
              style={styles.searchbar}
            />
          </Card.Content>
        </Card>

        <View style={styles.notesSection}>
          <Text style={styles.sectionTitle}>
            {searchQuery ? `Search Results (${filteredNotes.length})` : 'Your Notes'}
          </Text>
          
          {filteredNotes.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Card.Content>
                <Text style={styles.emptyText}>
                  {searchQuery 
                    ? 'No notes found matching your search.' 
                    : 'No notes yet. Add your first note to get started! 📝'
                  }
                </Text>
              </Card.Content>
            </Card>
          ) : (
            <FlatList
              data={filteredNotes}
              renderItem={renderNoteCard}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>

        <Card style={styles.tipsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>📚 Note-Taking Tips</Text>
            <Text style={styles.tipText}>
              • Use clear, descriptive titles for easy searching{'\n'}
              • Organize notes by subject for better structure{'\n'}
              • Review and update notes regularly{'\n'}
              • Include key concepts, formulas, and examples{'\n'}
              • Add dates to track when concepts were learned{'\n'}
              • Use bullet points for better readability
            </Text>
          </Card.Content>
        </Card>
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setShowAddDialog(true)}
        label="Add Note"
      />

      <Portal>
        <Dialog visible={showAddDialog} onDismiss={() => setShowAddDialog(false)}>
          <Dialog.Title>Add New Note</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Note Title"
              value={newNoteTitle}
              onChangeText={setNewNoteTitle}
              style={styles.dialogInput}
              mode="outlined"
              placeholder="e.g., Market Structures Summary"
            />
            <TextInput
              label="Subject"
              value={newNoteSubject}
              onChangeText={setNewNoteSubject}
              style={styles.dialogInput}
              mode="outlined"
              placeholder="e.g., ECO525, GEN530"
            />
            <TextInput
              label="Note Content"
              value={newNoteContent}
              onChangeText={setNewNoteContent}
              multiline
              numberOfLines={6}
              style={styles.dialogInput}
              mode="outlined"
              placeholder="Write your note content here..."
            />
            <Text style={styles.dateInfo}>
              Date: {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onPress={handleAddNote} mode="contained">Add Note</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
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
    paddingBottom: 100,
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
  statsCard: {
    marginBottom: 20,
    backgroundColor: colors.primary,
    ...commonStyles.shadow,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 16,
    textAlign: 'center',
    fontFamily: 'Oswald-Medium',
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
    color: 'white',
    fontFamily: 'Oswald-Bold',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    fontFamily: 'Oswald-Regular',
  },
  subjectStatsCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  subjectGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  subjectItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 12,
    padding: 8,
    backgroundColor: colors.background,
    borderRadius: 8,
  },
  subjectCode: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
    fontFamily: 'Oswald-Medium',
  },
  subjectCount: {
    fontSize: 12,
    color: colors.placeholder,
    fontFamily: 'Oswald-Regular',
  },
  searchCard: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  searchbar: {
    backgroundColor: colors.background,
  },
  notesSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
    fontFamily: 'Oswald-Medium',
  },
  emptyCard: {
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  emptyText: {
    fontSize: 16,
    color: colors.placeholder,
    textAlign: 'center',
    fontStyle: 'italic',
    fontFamily: 'Oswald-Regular',
  },
  noteCard: {
    marginBottom: 12,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  noteInfo: {
    flex: 1,
    marginRight: 12,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
    fontFamily: 'Oswald-Medium',
  },
  noteDate: {
    fontSize: 12,
    color: colors.placeholder,
    fontFamily: 'Oswald-Regular',
  },
  noteActions: {
    alignItems: 'flex-end',
  },
  subjectChip: {
    backgroundColor: 'transparent',
    marginBottom: 4,
  },
  noteContent: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    marginBottom: 12,
    fontFamily: 'Oswald-Regular',
  },
  viewButton: {
    alignSelf: 'flex-start',
    borderColor: colors.primary,
  },
  tipsCard: {
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  tipText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    fontFamily: 'Oswald-Regular',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary,
  },
  dialogInput: {
    marginBottom: 12,
  },
  dateInfo: {
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
    fontStyle: 'italic',
    fontFamily: 'Oswald-Regular',
  },
});

export default NotesResourcesScreen;