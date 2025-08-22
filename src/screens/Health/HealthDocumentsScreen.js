import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  Image,
  Dimensions,
} from 'react-native';
import { Button } from 'react-native-paper';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { theme } from '../../utils/theme';
import { createSimpleAxiosInstance } from '../../services/simpleConnectionService';

const HealthDocumentsScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [documentsFolder, setDocumentsFolder] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [showDocumentModal, setShowDocumentModal] = useState(false);

  useEffect(() => {
    loadDocumentsFolder();
  }, []);

  const loadDocumentsFolder = async () => {
    try {
      setLoading(true);
      const axiosInstance = createSimpleAxiosInstance();
      
      const response = await axiosInstance.get('/health/documents/folder');
      
      if (response.data && response.data.folder) {
        setDocumentsFolder(response.data.folder);
      } else {
        setDocumentsFolder({
          totalDocuments: 0,
          folders: [],
          allDocuments: []
        });
      }
    } catch (error) {
      console.error('Error loading documents folder:', error);
      showToast('Failed to load health documents', 'error');
      setDocumentsFolder({
        totalDocuments: 0,
        folders: [],
        allDocuments: []
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDocumentsFolder();
    setRefreshing(false);
    showToast('Documents refreshed!', 'success');
  };

  const handleDocumentPress = async (document) => {
    try {
      // Check if it's an image
      if (document.type && document.type.startsWith('image/')) {
        // Show in modal for images
        setSelectedDocument(document);
        setShowDocumentModal(true);
      } else {
        // Try to open with external app for other documents
        const supported = await Linking.canOpenURL(document.url);
        if (supported) {
          await Linking.openURL(document.url);
        } else {
          showToast('Cannot open this document type', 'error');
        }
      }
    } catch (error) {
      console.error('Error opening document:', error);
      showToast('Failed to open document', 'error');
    }
  };

  const closeDocumentModal = () => {
    setShowDocumentModal(false);
    setSelectedDocument(null);
  };

  const handleDeleteDocument = async (documentId, documentName) => {
    Alert.alert(
      'Delete Document',
      `Are you sure you want to delete "${documentName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const axiosInstance = createSimpleAxiosInstance();
              await axiosInstance.delete(`/health/documents/${documentId}`);
              showToast('Document deleted successfully', 'success');
              loadDocumentsFolder(); // Refresh the folder
            } catch (error) {
              console.error('Error deleting document:', error);
              showToast('Failed to delete document', 'error');
            }
          }
        }
      ]
    );
  };

  const renderFolder = (folder) => (
    <View key={folder.type} style={styles.folderContainer}>
      <View style={styles.folderHeader}>
        <Text style={styles.folderIcon}>{folder.icon}</Text>
        <View style={styles.folderInfo}>
          <Text style={styles.folderName}>{folder.name}</Text>
          <Text style={styles.folderCount}>{folder.count} documents</Text>
        </View>
      </View>
      
      <View style={styles.documentsContainer}>
        {folder.documents.map((document) => (
          <TouchableOpacity
            key={document.id}
            style={styles.documentItem}
            onPress={() => handleDocumentPress(document)}
            onLongPress={() => handleDeleteDocument(document.id, document.name)}
          >
            <View style={styles.documentInfo}>
              <Text style={styles.documentName}>{document.name}</Text>
              <Text style={styles.documentDate}>
                {new Date(document.uploadDate).toLocaleDateString()}
              </Text>
              <Text style={styles.documentType}>{document.type}</Text>
            </View>
            <Text style={styles.documentArrow}>→</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading health documents...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Health Documents</Text>
        <Text style={styles.subtitle}>
          {documentsFolder?.totalDocuments || 0} documents stored
        </Text>
        
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={handleRefresh}
          disabled={refreshing}
        >
          <Text style={styles.refreshButtonText}>
            {refreshing ? 'Refreshing...' : '🔄 Refresh'}
          </Text>
        </TouchableOpacity>
      </View>

      {documentsFolder?.totalDocuments === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📁</Text>
          <Text style={styles.emptyTitle}>No Documents Yet</Text>
          <Text style={styles.emptyText}>
            Upload your first health document to get started
          </Text>
          <TouchableOpacity
            style={styles.uploadButton}
            onPress={() => navigation.navigate('HealthUpload')}
          >
            <Text style={styles.uploadButtonText}>Upload Document</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.content}>
          {documentsFolder?.lastUpdated && (
            <Text style={styles.lastUpdated}>
              Last updated: {new Date(documentsFolder.lastUpdated).toLocaleString()}
            </Text>
          )}

          {documentsFolder?.folders?.map(renderFolder)}

          <View style={styles.uploadContainer}>
            <TouchableOpacity
              style={styles.uploadButton}
              onPress={() => navigation.navigate('HealthUpload')}
            >
              <Text style={styles.uploadButtonText}>+ Upload New Document</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Document Viewer Modal */}
      <Modal
        visible={showDocumentModal}
        transparent={true}
        animationType="fade"
        onRequestClose={closeDocumentModal}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedDocument?.name || 'Document'}
              </Text>
              <Button
                mode="text"
                onPress={closeDocumentModal}
                textColor={theme.colors.primary}
              >
                Close
              </Button>
            </View>
            
            {selectedDocument && (
              <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                {selectedDocument.type && selectedDocument.type.startsWith('image/') ? (
                  <Image
                    source={{ uri: selectedDocument.url }}
                    style={styles.documentImage}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={styles.documentPreview}>
                    <Text style={styles.documentPreviewText}>
                      Document preview not available
                    </Text>
                    <Button
                      mode="contained"
                      onPress={() => Linking.openURL(selectedDocument.url)}
                      style={styles.openExternalButton}
                    >
                      Open in External App
                    </Button>
                  </View>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: theme.colors.text,
  },
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    marginBottom: 15,
  },
  refreshButton: {
    alignSelf: 'flex-start',
    padding: 8,
    borderRadius: 6,
    backgroundColor: theme.colors.surface,
  },
  refreshButtonText: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  lastUpdated: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  content: {
    padding: 20,
    paddingTop: 10,
  },
  folderContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  folderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  folderIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  folderInfo: {
    flex: 1,
  },
  folderName: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
  },
  folderCount: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  documentsContainer: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: 10,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    marginBottom: 8,
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 2,
  },
  documentDate: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  documentType: {
    fontSize: 11,
    color: theme.colors.primary,
    textTransform: 'uppercase',
  },
  documentArrow: {
    fontSize: 18,
    color: theme.colors.textSecondary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  uploadContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  uploadButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    width: '90%',
    maxHeight: '80%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    flex: 1,
    marginRight: 16,
  },
  modalBody: {
    flex: 1,
  },
  documentImage: {
    width: '100%',
    height: 400,
    backgroundColor: theme.colors.background,
  },
  documentPreview: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  documentPreviewText: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  openExternalButton: {
    marginTop: 10,
  },
});

export default HealthDocumentsScreen;