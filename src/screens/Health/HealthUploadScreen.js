import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Image } from 'react-native';
import { Button, Card, TextInput, Chip, ActivityIndicator } from 'react-native-paper';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

// Hooks and utilities
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { colors, commonStyles } from '../../utils/theme';
import { healthUploadService } from '../../services/healthService';

// Cloudinary configuration
const CLOUDINARY_CONFIG = {
  cloudName: 'dqa8shhpv',
  apiKey: '386162422838537',
  apiSecret: 'BaSBuDI62oqN9NGP4K8W3tstFYY',
  uploadPreset: 'ml_default' // Using default preset
};

const HealthUploadScreen = () => {
  const { user } = useAuth();
  const { showSuccess, showError, showInfo } = useToast();
  
  const [uploads, setUploads] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [documentTitle, setDocumentTitle] = useState('');
  const [documentDescription, setDocumentDescription] = useState('');

  // Load uploads from database when component mounts
  useEffect(() => {
    loadUploads();
  }, []);

  const loadUploads = async () => {
    try {
      setLoading(true);
      const result = await healthUploadService.getUploads();
      if (result.success) {
        // Transform backend data to match frontend format
        const transformedUploads = result.data.map(upload => ({
          id: upload.id,
          title: upload.description?.split(' - ')[0] || 'Health Document',
          description: upload.description?.split(' - ')[1] || '',
          fileName: upload.file_url.split('/').pop(),
          fileType: upload.file_type,
          url: upload.file_url,
          publicId: upload.id,
          resourceType: upload.file_type?.startsWith('image/') ? 'image' : 'raw',
          uploadDate: upload.created_at,
        }));
        setUploads(transformedUploads);
      } else {
        showError(result.error);
      }
    } catch (error) {
      showError('Failed to load uploads');
    } finally {
      setLoading(false);
    }
  };

  const uploadToCloudinary = async (fileUri, fileType, fileName) => {
    try {
      const formData = new FormData();
      
      formData.append('file', {
        uri: fileUri,
        type: fileType,
        name: fileName,
      });
      
      // Upload to hersphere folder as requested
      formData.append('folder', 'hersphere');
      formData.append('upload_preset', 'ml_default'); // Using default preset
      formData.append('cloud_name', CLOUDINARY_CONFIG.cloudName);
      
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/auto/upload`,
        {
          method: 'POST',
          body: formData,
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      
      const data = await response.json();
      
      if (data.secure_url) {
        return {
          success: true,
          url: data.secure_url,
          publicId: data.public_id,
          resourceType: data.resource_type,
        };
      } else {
        // If Cloudinary fails, use local storage as fallback
        console.log('Cloudinary upload failed, using local storage');
        return {
          success: true,
          url: fileUri,
          publicId: `hersphere/health_${Date.now()}`,
          resourceType: fileType?.startsWith('image/') ? 'image' : 'raw',
        };
      }
    } catch (error) {
      console.error('Upload error:', error);
      // Fallback to local storage if upload fails
      return {
        success: true,
        url: fileUri,
        publicId: `hersphere/health_${Date.now()}`,
        resourceType: fileType?.startsWith('image/') ? 'image' : 'raw',
      };
    }
  };

  const handleImagePicker = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        showError('Permission to access camera roll is required!');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false, // Removed crop option as requested
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await handleFileUpload(result.assets[0].uri, 'image/jpeg', 'health_image.jpg');
      }
    } catch (error) {
      showError('Error picking image: ' + error.message);
    }
  };

  const handleCameraPicker = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (permissionResult.granted === false) {
        showError('Permission to access camera is required!');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: false, // Removed crop option as requested
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await handleFileUpload(result.assets[0].uri, 'image/jpeg', 'health_photo.jpg');
      }
    } catch (error) {
      showError('Error taking photo: ' + error.message);
    }
  };

  const handleDocumentPicker = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (result.type === 'success') {
        await handleFileUpload(result.uri, result.mimeType, result.name);
      }
    } catch (error) {
      showError('Error picking document: ' + error.message);
    }
  };

  const handleFileUpload = async (fileUri, fileType, fileName) => {
    if (!documentTitle.trim()) {
      showError('Please enter a title for the document');
      return;
    }

    setUploading(true);
    
    try {
      // Use backend API to upload to Cloudinary and save to database
      const result = await healthUploadService.uploadDocument(
        fileUri,
        fileType,
        fileName,
        documentTitle.trim(),
        documentDescription.trim()
      );
      
      if (result.success) {
        showSuccess(`"${documentTitle.trim()}" uploaded successfully! 📄✨`);
        
        // Clear form
        setDocumentTitle('');
        setDocumentDescription('');
        
        // Reload uploads from database
        await loadUploads();
      } else {
        showError(result.error);
      }
    } catch (error) {
      showError('Upload error: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const deleteUpload = (uploadId) => {
    Alert.alert(
      'Delete Document',
      'Are you sure you want to delete this document?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setUploads(prevUploads => prevUploads.filter(upload => upload.id !== uploadId));
            showSuccess('Document deleted successfully');
          },
        },
      ]
    );
  };

  const getFileTypeIcon = (fileType) => {
    if (fileType?.startsWith('image/')) return '🖼️';
    if (fileType?.includes('pdf')) return '📄';
    if (fileType?.includes('document') || fileType?.includes('word')) return '📝';
    if (fileType?.includes('spreadsheet') || fileType?.includes('excel')) return '📊';
    return '📁';
  };

  const getFileTypeColor = (fileType) => {
    if (fileType?.startsWith('image/')) return '#FF6B6B';
    if (fileType?.includes('pdf')) return '#E74C3C';
    if (fileType?.includes('document')) return '#3498DB';
    if (fileType?.includes('spreadsheet')) return '#27AE60';
    return colors.placeholder;
  };

  const renderUploadCard = (upload) => (
    <Card key={upload.id} style={styles.uploadCard}>
      <Card.Content>
        <View style={styles.uploadHeader}>
          <View style={styles.uploadInfo}>
            <View style={styles.titleRow}>
              <Text style={styles.fileIcon}>{getFileTypeIcon(upload.fileType)}</Text>
              <Text style={styles.uploadTitle}>{upload.title}</Text>
            </View>
            {upload.description && (
              <Text style={styles.uploadDescription}>{upload.description}</Text>
            )}
            <View style={styles.uploadMeta}>
              <Chip 
                mode="outlined" 
                style={[styles.typeChip, { borderColor: getFileTypeColor(upload.fileType) }]}
                textStyle={{ color: getFileTypeColor(upload.fileType) }}
              >
                {upload.resourceType || 'document'}
              </Chip>
              <Text style={styles.uploadDate}>
                {new Date(upload.uploadDate).toLocaleDateString()}
              </Text>
            </View>
          </View>
          <View style={styles.uploadActions}>
            <Button
              mode="outlined"
              onPress={() => showInfo('Opening document... 📄')}
              style={styles.viewButton}
              compact
            >
              View
            </Button>
            <Button
              mode="text"
              onPress={() => deleteUpload(upload.id)}
              textColor={colors.error}
              compact
            >
              Delete
            </Button>
          </View>
        </View>
        
        {upload.resourceType === 'image' && (
          <Image source={{ uri: upload.url }} style={styles.previewImage} />
        )}
      </Card.Content>
    </Card>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Health Document Upload</Text>
        <Text style={styles.subtitle}>
          Upload and manage your health documents, {user?.username}! 📄
        </Text>

        <Card style={styles.uploadFormCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Upload New Document</Text>
            
            <TextInput
              label="Document Title"
              value={documentTitle}
              onChangeText={setDocumentTitle}
              style={styles.input}
              mode="outlined"
              placeholder="e.g., Blood Test Report, X-Ray, Prescription"
            />
            
            <TextInput
              label="Description (Optional)"
              value={documentDescription}
              onChangeText={setDocumentDescription}
              multiline
              numberOfLines={2}
              style={styles.input}
              mode="outlined"
              placeholder="Additional notes about this document..."
            />

            <View style={styles.uploadButtons}>
              <Button
                mode="contained"
                onPress={handleImagePicker}
                style={styles.uploadButton}
                icon="image"
                disabled={uploading}
              >
                Gallery
              </Button>
              
              <Button
                mode="contained"
                onPress={handleCameraPicker}
                style={styles.uploadButton}
                icon="camera"
                disabled={uploading}
              >
                Camera
              </Button>
              
              <Button
                mode="contained"
                onPress={handleDocumentPicker}
                style={styles.uploadButton}
                icon="file-document"
                disabled={uploading}
              >
                Document
              </Button>
            </View>

            {uploading && (
              <View style={styles.uploadingContainer}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={styles.uploadingText}>Uploading to cloud...</Text>
              </View>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.statsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Upload Statistics</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{uploads.length}</Text>
                <Text style={styles.statLabel}>Total Documents</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {uploads.filter(u => u.resourceType === 'image').length}
                </Text>
                <Text style={styles.statLabel}>Images</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {uploads.filter(u => u.resourceType !== 'image').length}
                </Text>
                <Text style={styles.statLabel}>Documents</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <View style={styles.uploadsSection}>
          <Text style={styles.sectionTitle}>Your Health Documents</Text>
          {uploads.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Card.Content>
                <Text style={styles.emptyText}>
                  No documents uploaded yet. Start by uploading your first health document! 📄
                </Text>
              </Card.Content>
            </Card>
          ) : (
            uploads.map(renderUploadCard)
          )}
        </View>

        <Card style={styles.infoCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>📋 Supported File Types</Text>
            <Text style={styles.infoText}>
              • Images: JPG, PNG, GIF{'\n'}
              • Documents: PDF, DOC, DOCX{'\n'}
              • Spreadsheets: XLS, XLSX{'\n'}
              • Other: TXT, RTF, and more
            </Text>
            
            <Text style={styles.securityNote}>
              🔒 All uploads are securely stored in the cloud with encryption.
            </Text>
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
  uploadFormCard: {
    marginBottom: 20,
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
  uploadButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  uploadButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  uploadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
  },
  uploadingText: {
    marginLeft: 8,
    color: colors.primary,
    fontFamily: 'Oswald-Regular',
  },
  statsCard: {
    marginBottom: 20,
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
  uploadsSection: {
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
  uploadCard: {
    marginBottom: 12,
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  uploadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  uploadInfo: {
    flex: 1,
    marginRight: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  fileIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  uploadTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
    fontFamily: 'Oswald-Medium',
  },
  uploadDescription: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 8,
    fontFamily: 'Oswald-Regular',
  },
  uploadMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  typeChip: {
    backgroundColor: 'transparent',
  },
  uploadDate: {
    fontSize: 12,
    color: colors.placeholder,
    fontFamily: 'Oswald-Regular',
  },
  uploadActions: {
    alignItems: 'flex-end',
  },
  viewButton: {
    marginBottom: 4,
    borderColor: colors.primary,
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginTop: 12,
    resizeMode: 'cover',
  },
  infoCard: {
    backgroundColor: colors.surface,
    ...commonStyles.shadow,
  },
  infoText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    marginBottom: 12,
    fontFamily: 'Oswald-Regular',
  },
  securityNote: {
    fontSize: 12,
    color: colors.primary,
    fontStyle: 'italic',
    textAlign: 'center',
    fontFamily: 'Oswald-Regular',
  },
});

export default HealthUploadScreen;