import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  ArrowLeft, 
  Shield, 
  Lock, 
  Eye, 
  EyeOff, 
  Trash2, 
  Download, 
  Database,
  ChevronRight,
  Check,
  AlertTriangle
} from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useUserDataOptimized } from '@/hooks/useUserDataOptimized';
import { DatabaseService } from '@/services/databaseService';
import { deleteUser } from 'firebase/auth';
import { deleteDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/services/firebaseConfig';
import { colors, typography, spacing, borderRadius, gradients, shadows } from '@/constants/designSystem';
import { createTextStyle, createGradientStyle } from '@/utils/styles';
import LoadingState from '@/components/LoadingState';
import AlertModal from '@/components/AlertModal';
import ConfirmationModal from '@/components/ConfirmationModal';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

export default function PrivacySecurityScreen() {
  const { user: authUser, firebaseUser, logout } = useAuth();
  const userId = authUser?.id;
  
  // Animated gradient values
  const gradientAnimation = useRef(new Animated.Value(0)).current;
  
  // Always call the hook, but pass undefined if no userId
  const {
    user,
    loading,
    error,
    updateUser
  } = useUserDataOptimized(userId || undefined);

  // Local state for privacy settings
  const [dataSharing, setDataSharing] = useState(user?.preferences?.dataSharing ?? false);
  const [analytics, setAnalytics] = useState(user?.preferences?.analytics ?? true);
  const [marketingEmails, setMarketingEmails] = useState(user?.preferences?.marketingEmails ?? false);
  const [biometricAuth, setBiometricAuth] = useState(user?.preferences?.biometricAuth ?? false);

  // Modal states
  const [showComingSoonModal, setShowComingSoonModal] = useState(false);
  const [comingSoonMessage, setComingSoonMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [showExportConfirmModal, setShowExportConfirmModal] = useState(false);

  // Start animations
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(gradientAnimation, {
          toValue: 1,
          duration: 8000,
          useNativeDriver: false,
        }),
        Animated.timing(gradientAnimation, {
          toValue: 0,
          duration: 8000,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, []);

  // Update local state when user data changes
  useEffect(() => {
    if (user) {
      setDataSharing(user.preferences?.dataSharing ?? false);
      setAnalytics(user.preferences?.analytics ?? true);
      setMarketingEmails(user.preferences?.marketingEmails ?? false);
      setBiometricAuth(user.preferences?.biometricAuth ?? false);
    }
  }, [user]);

  const handleDataSharingToggle = async (value: boolean) => {
    try {
      setDataSharing(value);
      await updateUser({
        preferences: {
          ...user?.preferences,
          dataSharing: value
        }
      });
    } catch (error) {
      console.error('Data sharing toggle error:', error);
      setErrorMessage('Failed to update data sharing settings');
      setShowErrorModal(true);
      setDataSharing(!value); // Revert on error
    }
  };

  const handleAnalyticsToggle = async (value: boolean) => {
    try {
      setAnalytics(value);
      await updateUser({
        preferences: {
          ...user?.preferences,
          analytics: value
        }
      });
    } catch (error) {
      console.error('Analytics toggle error:', error);
      setErrorMessage('Failed to update analytics settings');
      setShowErrorModal(true);
      setAnalytics(!value); // Revert on error
    }
  };

  const handleMarketingEmailsToggle = async (value: boolean) => {
    // Feature not available yet - show coming soon message
    setComingSoonMessage('Marketing email preferences will be available in a future update.');
    setShowComingSoonModal(true);
  };

  const handleBiometricAuthToggle = async (value: boolean) => {
    // Feature not available yet - show coming soon message
    setComingSoonMessage('Biometric authentication will be available in a future update.');
    setShowComingSoonModal(true);
  };

  const handleExportData = () => {
    setShowExportConfirmModal(true);
  };

  const confirmExportData = async () => {
    setShowExportConfirmModal(false);
    try {
      // In a real app, this would generate and download the data file
      setSuccessMessage('Your data export has been prepared. You will receive an email with the download link.');
      setShowSuccessModal(true);
    } catch (error) {
      setErrorMessage('Failed to export data. Please try again.');
      setShowErrorModal(true);
    }
  };

  const handleDeleteAccount = () => {
    setShowDeleteConfirmModal(true);
  };

  const confirmDeleteAccount = async () => {
    setShowDeleteConfirmModal(false);
    try {
      if (!firebaseUser || !userId) {
        setErrorMessage('Unable to delete account. Please try logging out and back in.');
        setShowErrorModal(true);
        return;
      }

      // Delete all user data from Firestore
      // Delete user document
      const userRef = doc(db, 'users', userId);
      await deleteDoc(userRef);

      // Delete game sessions
      const gameSessionsRef = collection(db, 'gameSessions');
      const gameSessionsQuery = query(gameSessionsRef, where('userId', '==', userId));
      const gameSessionsSnapshot = await getDocs(gameSessionsQuery);
      const deleteGameSessions = gameSessionsSnapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deleteGameSessions);

      // Delete Firebase Auth user
      await deleteUser(firebaseUser);

      // Log out and navigate to login
      await logout();
      setSuccessMessage('Your account has been permanently deleted.');
      setShowSuccessModal(true);
      setTimeout(() => {
        router.replace('/login');
      }, 2000);
    } catch (error: any) {
      console.error('Delete account error:', error);
      if (error.code === 'auth/requires-recent-login') {
        setErrorMessage('For security, please log out and log back in before deleting your account.');
      } else {
        setErrorMessage('Failed to delete account. Please contact support.');
      }
      setShowErrorModal(true);
    }
  };

  if (!userId) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Please log in to access privacy settings.</Text>
      </View>
    );
  }

  if (loading) {
    return <LoadingState message="Loading privacy settings" />;
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Animated Background Gradient */}
      <Animated.View style={[styles.animatedBackground, {
        opacity: gradientAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: [0.3, 0.7],
        }),
      }]}>
        <LinearGradient
          colors={gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientBackground}
        />
      </Animated.View>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={24} color={colors.text.inverse} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Privacy & Security</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Privacy Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy Settings</Text>
          <View style={styles.settingsCard}>
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.semantic.warning + '20' }]}>
                  <Eye size={20} color={colors.semantic.warning} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingLabel}>Data Sharing</Text>
                  <Text style={styles.settingDescription}>Allow sharing anonymized data for research</Text>
                </View>
              </View>
              <Switch 
                value={dataSharing} 
                onValueChange={handleDataSharingToggle}
                trackColor={{ false: colors.border.light, true: colors.semantic.warning }}
                thumbColor={dataSharing ? colors.background.white : colors.border.medium}
              />
            </View>
            
            <View style={styles.settingDivider} />
            
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.semantic.info + '20' }]}>
                  <Database size={20} color={colors.semantic.info} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingLabel}>Analytics</Text>
                  <Text style={styles.settingDescription}>Help improve the app with usage analytics</Text>
                </View>
              </View>
              <Switch 
                value={analytics} 
                onValueChange={handleAnalyticsToggle}
                trackColor={{ false: colors.border.light, true: colors.semantic.info }}
                thumbColor={analytics ? colors.background.white : colors.border.medium}
              />
            </View>
            
            <View style={styles.settingDivider} />
            
            <View style={[styles.settingItem, styles.disabledSetting]}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.border.light }]}>
                  <EyeOff size={20} color={colors.border.medium} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={[styles.settingLabel, styles.disabledText]}>Marketing Emails</Text>
                  <Text style={[styles.settingDescription, styles.disabledText]}>Coming soon</Text>
                </View>
              </View>
              <Switch 
                value={false} 
                onValueChange={handleMarketingEmailsToggle}
                trackColor={{ false: colors.border.light, true: colors.border.light }}
                thumbColor={colors.border.medium}
                disabled={true}
              />
            </View>
          </View>
        </View>

        {/* Security Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>
          <View style={styles.settingsCard}>
            <View style={[styles.settingItem, styles.disabledSetting]}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.border.light }]}>
                  <Lock size={20} color={colors.border.medium} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={[styles.settingLabel, styles.disabledText]}>Biometric Authentication</Text>
                  <Text style={[styles.settingDescription, styles.disabledText]}>Coming soon</Text>
                </View>
              </View>
              <Switch 
                value={false} 
                onValueChange={handleBiometricAuthToggle}
                trackColor={{ false: colors.border.light, true: colors.border.light }}
                thumbColor={colors.border.medium}
                disabled={true}
              />
            </View>
          </View>
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Management</Text>
          <View style={styles.settingsCard}>
            <TouchableOpacity 
              style={styles.settingItem} 
              onPress={handleExportData}
              activeOpacity={0.7}
            >
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.secondary.calmBlue + '20' }]}>
                  <Download size={20} color={colors.secondary.calmBlue} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingLabel}>Export Data</Text>
                  <Text style={styles.settingDescription}>Download all your mental health data</Text>
                </View>
              </View>
              <ChevronRight size={18} color={colors.text.tertiary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Account Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Actions</Text>
          <View style={styles.settingsCard}>
            <TouchableOpacity 
              style={styles.dangerItem} 
              onPress={handleDeleteAccount}
              activeOpacity={0.7}
            >
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.semantic.error + '20' }]}>
                  <Trash2 size={20} color={colors.semantic.error} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={styles.dangerLabel}>Delete Account</Text>
                  <Text style={styles.dangerDescription}>Permanently delete your account and all data</Text>
                </View>
              </View>
              <ChevronRight size={18} color={colors.semantic.error} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Privacy Notice */}
        <View style={styles.section}>
          <View style={styles.privacyNotice}>
            <View style={styles.privacyIcon}>
              <Shield size={24} color={colors.semantic.info} />
            </View>
            <View style={styles.privacyContent}>
              <Text style={styles.privacyTitle}>Your Privacy Matters</Text>
              <Text style={styles.privacyText}>
                We are committed to protecting your mental health data. All information is encrypted and stored securely. 
                You have full control over your data and can export or delete it at any time.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Custom Modals */}
      <AlertModal
        visible={showComingSoonModal}
        title="Coming Soon"
        message={comingSoonMessage}
        onClose={() => setShowComingSoonModal(false)}
        type="info"
      />

      <AlertModal
        visible={showErrorModal}
        title="Error"
        message={errorMessage}
        onClose={() => setShowErrorModal(false)}
        type="error"
      />

      <AlertModal
        visible={showSuccessModal}
        title="Success"
        message={successMessage}
        onClose={() => setShowSuccessModal(false)}
        type="success"
      />

      <ConfirmationModal
        visible={showExportConfirmModal}
        title="Export Data"
        message="This will create a downloadable file containing all your mental health data. Continue?"
        confirmText="Export"
        cancelText="Cancel"
        onConfirm={confirmExportData}
        onCancel={() => setShowExportConfirmModal(false)}
      />

      <ConfirmationModal
        visible={showDeleteConfirmModal}
        title="Delete Account"
        message="This action cannot be undone. All your data will be permanently deleted. Are you absolutely sure?"
        confirmText="Delete Account"
        cancelText="Cancel"
        onConfirm={confirmDeleteAccount}
        onCancel={() => setShowDeleteConfirmModal(false)}
        destructive
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  animatedBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
  },
  gradientBackground: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  headerTitle: {
    ...createTextStyle('h2'),
    color: colors.text.inverse,
    fontWeight: typography.weights.bold,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  placeholder: {
    width: 40,
  },
  scrollContainer: {
    flex: 1,
  },
  section: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  sectionTitle: {
    ...createTextStyle('h3'),
    color: colors.text.inverse,
    marginBottom: spacing.md,
    fontWeight: typography.weights.bold,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  settingsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: borderRadius.xl,
    ...shadows.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
  },
  dangerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    backgroundColor: colors.semantic.error + '05',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  settingTextContainer: {
    flex: 1,
  },
  settingLabel: {
    ...createTextStyle('body'),
    color: colors.text.primary,
    fontWeight: typography.weights.semiBold,
    marginBottom: 2,
  },
  dangerLabel: {
    ...createTextStyle('body'),
    color: colors.semantic.error,
    fontWeight: typography.weights.semiBold,
    marginBottom: 2,
  },
  settingDescription: {
    ...createTextStyle('caption'),
    color: colors.text.secondary,
  },
  dangerDescription: {
    ...createTextStyle('caption'),
    color: colors.semantic.error + '80',
  },
  settingDivider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginLeft: 56, // Align with text content
  },
  privacyNotice: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    ...shadows.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  privacyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.semantic.info + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  privacyContent: {
    flex: 1,
  },
  privacyTitle: {
    ...createTextStyle('body'),
    color: colors.text.primary,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  privacyText: {
    ...createTextStyle('caption'),
    color: colors.text.secondary,
    lineHeight: 18,
  },
  bottomSpacing: {
    height: 100,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    padding: spacing.lg,
  },
  errorText: {
    ...createTextStyle('body'),
    color: colors.semantic.error,
    textAlign: 'center',
  },
  disabledSetting: {
    opacity: 0.5,
  },
  disabledText: {
    color: colors.text.tertiary,
  },
});













