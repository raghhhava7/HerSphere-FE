import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { profileApi } from '../api';
import { useToast } from '../context/ToastContext';
import { theme } from '../utils/theme';

const ProfileScreen = () => {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Profile form state
  const [profileData, setProfileData] = useState({
    email: user?.email || '',
    full_name: user?.profile?.full_name || '',
    bio: user?.profile?.bio || '',
    date_of_birth: user?.profile?.date_of_birth || '',
    location: user?.profile?.location || '',
    phone: user?.profile?.phone || '',
    emergency_contact: user?.profile?.emergency_contact || '',
    health_conditions: user?.profile?.health_conditions || '',
    goals: user?.profile?.goals || '',
  });

  // Load profile data on component mount
  useEffect(() => {
    loadProfile();
  }, []);

  // Reload profile data when user changes (for user switching)
  useEffect(() => {
    if (user?.id) {
      console.log('User changed, reloading profile data for user:', user.id);
      loadProfile();
      // Update form data with new user info
      setProfileData({
        email: user?.email || '',
        full_name: user?.profile?.full_name || '',
        bio: user?.profile?.bio || '',
        date_of_birth: user?.profile?.date_of_birth || '',
        location: user?.profile?.location || '',
        phone: user?.profile?.phone || '',
        emergency_contact: user?.profile?.emergency_contact || '',
        health_conditions: user?.profile?.health_conditions || '',
        goals: user?.profile?.goals || '',
      });
    }
  }, [user?.id]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const result = await profileApi.getProfile();
      
      if (result.success) {
        const { user: userData } = result.data;
        setProfileData({
          email: userData.email || '',
          full_name: userData.profile?.full_name || '',
          bio: userData.profile?.bio || '',
          date_of_birth: userData.profile?.date_of_birth || '',
          location: userData.profile?.location || '',
          phone: userData.profile?.phone || '',
          emergency_contact: userData.profile?.emergency_contact || '',
          health_conditions: userData.profile?.health_conditions || '',
          goals: userData.profile?.goals || '',
        });
      } else {
        showToast(result.error || 'Failed to load profile', 'error');
      }
    } catch (error) {
      console.error('Load profile error:', error);
      showToast('Failed to load profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      // Validate required fields
      if (!profileData.email.trim()) {
        showToast('Email is required', 'error');
        return;
      }
      
      // Only send fields that have changed
      const updatedFields = {};
      
      // Only include email if it has changed
      if (profileData.email !== user.email) {
        updatedFields.email = profileData.email;
      }
      
      // Include other profile fields that have values
      if (profileData.full_name !== undefined) updatedFields.full_name = profileData.full_name;
      if (profileData.bio !== undefined) updatedFields.bio = profileData.bio;
      if (profileData.date_of_birth !== undefined) updatedFields.date_of_birth = profileData.date_of_birth;
      if (profileData.location !== undefined) updatedFields.location = profileData.location;
      if (profileData.phone !== undefined) updatedFields.phone = profileData.phone;
      if (profileData.emergency_contact !== undefined) updatedFields.emergency_contact = profileData.emergency_contact;
      if (profileData.health_conditions !== undefined) updatedFields.health_conditions = profileData.health_conditions;
      if (profileData.goals !== undefined) updatedFields.goals = profileData.goals;

      const result = await profileApi.updateProfile(updatedFields);
      
      if (result.success) {
        showToast('Profile updated successfully!', 'success');
        
        // Update user context with new data
        const updatedUser = {
          ...user,
          email: profileData.email,
          profile: {
            ...user.profile,
            full_name: profileData.full_name,
            bio: profileData.bio,
            date_of_birth: profileData.date_of_birth,
            location: profileData.location,
            phone: profileData.phone,
            emergency_contact: profileData.emergency_contact,
            health_conditions: profileData.health_conditions,
            goals: profileData.goals,
          }
        };
        setUser(updatedUser);
      } else {
        showToast(result.error || 'Failed to update profile', 'error');
      }
    } catch (error) {
      console.error('Save profile error:', error);
      showToast('Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile Settings</Text>
        <Text style={styles.subtitle}>Manage your personal information</Text>
      </View>

      <View style={styles.form}>
        {/* Basic Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email *</Text>
            <TextInput
              style={styles.input}
              value={profileData.email}
              onChangeText={(value) => handleInputChange('email', value)}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={profileData.full_name}
              onChangeText={(value) => handleInputChange('full_name', value)}
              placeholder="Enter your full name"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date of Birth</Text>
            <TextInput
              style={styles.input}
              value={profileData.date_of_birth}
              onChangeText={(value) => handleInputChange('date_of_birth', value)}
              placeholder="YYYY-MM-DD"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Location</Text>
            <TextInput
              style={styles.input}
              value={profileData.location}
              onChangeText={(value) => handleInputChange('location', value)}
              placeholder="Enter your location"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone</Text>
            <TextInput
              style={styles.input}
              value={profileData.phone}
              onChangeText={(value) => handleInputChange('phone', value)}
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
            />
          </View>
        </View>

        {/* Additional Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Additional Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Bio</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={profileData.bio}
              onChangeText={(value) => handleInputChange('bio', value)}
              placeholder="Tell us about yourself"
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Emergency Contact</Text>
            <TextInput
              style={styles.input}
              value={profileData.emergency_contact}
              onChangeText={(value) => handleInputChange('emergency_contact', value)}
              placeholder="Emergency contact information"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Health Conditions</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={profileData.health_conditions}
              onChangeText={(value) => handleInputChange('health_conditions', value)}
              placeholder="Any health conditions or allergies"
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Goals</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={profileData.goals}
              onChangeText={(value) => handleInputChange('goals', value)}
              placeholder="Your health and study goals"
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>Save Changes</Text>
          )}
        </TouchableOpacity>
      </View>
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
  },
  form: {
    padding: 20,
    paddingTop: 10,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 15,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: theme.colors.text,
    backgroundColor: theme.colors.surface,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default ProfileScreen;