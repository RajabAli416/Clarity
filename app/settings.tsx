import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  TextInput,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  ArrowLeft, 
  User, 
  Bell, 
  Heart, 
  Moon, 
  Sun, 
  Globe, 
  Shield, 
  ChevronRight,
  Save,
  Check
} from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useUserDataOptimized } from '@/hooks/useUserDataOptimized';
import { DatabaseService } from '@/services/databaseService';
import { colors, typography, spacing, borderRadius, gradients, shadows } from '@/constants/designSystem';
import { createTextStyle, createGradientStyle } from '@/utils/styles';
import LoadingState from '@/components/LoadingState';
import AlertModal from '@/components/AlertModal';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

export default function SettingsScreen() {
  const { user: authUser } = useAuth();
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

  // Local state for settings
  const [notifications, setNotifications] = useState(user?.preferences?.notifications ?? true);
  const [moodTracking, setMoodTracking] = useState(user?.preferences?.moodTracking ?? true);
  const [darkMode, setDarkMode] = useState(user?.preferences?.darkMode ?? false);
  const [language, setLanguage] = useState(user?.preferences?.language ?? 'en');
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [isEditing, setIsEditing] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [showComingSoonModal, setShowComingSoonModal] = useState(false);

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
      setName(user.name ?? '');
      setEmail(user.email ?? '');
      setNotifications(user.preferences?.notifications ?? true);
      setMoodTracking(user.preferences?.moodTracking ?? true);
      setDarkMode(user.preferences?.darkMode ?? false);
      setLanguage(user.preferences?.language ?? 'en');
    }
  }, [user]);

  const handleSaveChanges = async () => {
    try {
      await updateUser({
        name: name.trim(),
        email: email.trim(),
        preferences: {
          ...user?.preferences,
          notifications,
          moodTracking,
          language
        }
      });
      
      setIsEditing(false);
      setHasChanges(false);
      Alert.alert('Success', 'Settings saved successfully!');
    } catch (error) {
      console.error('Save settings error:', error);
      Alert.alert('Error', 'Failed to save settings. Please try again.');
    }
  };

  const handleNotificationToggle = (value: boolean) => {
    setNotifications(value);
    setHasChanges(true);
  };

  const handleMoodTrackingToggle = (value: boolean) => {
    setMoodTracking(value);
    setHasChanges(true);
  };

  const handleDarkModeToggle = (value: boolean) => {
    // Feature not available yet - show coming soon message
    setShowComingSoonModal(true);
  };

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    setHasChanges(true);
  };

  const handleNameChange = (newName: string) => {
    setName(newName);
    setHasChanges(true);
  };

  const handleEmailChange = (newEmail: string) => {
    setEmail(newEmail);
    setHasChanges(true);
  };

  if (!userId) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Please log in to access settings.</Text>
      </View>
    );
  }

  if (loading) {
    return <LoadingState message="Loading settings" />;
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
        <Text style={styles.headerTitle}>Settings</Text>
        {hasChanges && (
          <TouchableOpacity 
            style={styles.saveButton} 
            onPress={handleSaveChanges}
            activeOpacity={0.7}
          >
            <Save size={20} color={colors.text.inverse} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Profile Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Information</Text>
          <View style={styles.settingsCard}>
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.primary.pastelPurple + '20' }]}>
                  <User size={20} color={colors.primary.pastelPurple} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingLabel}>Name</Text>
                  <TextInput
                    style={styles.textInput}
                    value={name}
                    onChangeText={handleNameChange}
                    placeholder="Enter your name"
                    placeholderTextColor={colors.text.tertiary}
                    editable={isEditing}
                  />
                </View>
              </View>
            </View>
            
            <View style={styles.settingDivider} />
            
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.semantic.info + '20' }]}>
                  <Globe size={20} color={colors.semantic.info} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingLabel}>Email</Text>
                  <TextInput
                    style={styles.textInput}
                    value={email}
                    onChangeText={handleEmailChange}
                    placeholder="Enter your email"
                    placeholderTextColor={colors.text.tertiary}
                    keyboardType="email-address"
                    editable={isEditing}
                  />
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* App Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Preferences</Text>
          <View style={styles.settingsCard}>
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.semantic.info + '20' }]}>
                  <Bell size={20} color={colors.semantic.info} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingLabel}>Daily Reminders</Text>
                  <Text style={styles.settingDescription}>Get notified about mood checks</Text>
                </View>
              </View>
              <Switch 
                value={notifications} 
                onValueChange={handleNotificationToggle}
                trackColor={{ false: colors.border.light, true: colors.semantic.info }}
                thumbColor={notifications ? colors.background.white : colors.border.medium}
              />
            </View>
            
            <View style={styles.settingDivider} />
            
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.semantic.success + '20' }]}>
                  <Heart size={20} color={colors.semantic.success} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingLabel}>Mood Tracking</Text>
                  <Text style={styles.settingDescription}>Track your daily mood progress</Text>
                </View>
              </View>
              <Switch 
                value={moodTracking} 
                onValueChange={handleMoodTrackingToggle}
                trackColor={{ false: colors.border.light, true: colors.semantic.success }}
                thumbColor={moodTracking ? colors.background.white : colors.border.medium}
              />
            </View>
            
            <View style={styles.settingDivider} />
            
            <View style={[styles.settingItem, styles.disabledSetting]}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.border.light }]}>
                  <Moon size={20} color={colors.border.medium} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={[styles.settingLabel, styles.disabledText]}>Dark Mode</Text>
                  <Text style={[styles.settingDescription, styles.disabledText]}>Coming soon</Text>
                </View>
              </View>
              <Switch 
                value={false} 
                onValueChange={handleDarkModeToggle}
                trackColor={{ false: colors.border.light, true: colors.border.light }}
                thumbColor={colors.border.medium}
                disabled={true}
              />
            </View>
          </View>
        </View>

        {/* Language Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Language</Text>
          <View style={styles.settingsCard}>
            <TouchableOpacity 
              style={styles.settingItem} 
              onPress={() => handleLanguageChange('en')}
              activeOpacity={0.7}
            >
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.secondary.calmBlue + '20' }]}>
                  <Globe size={20} color={colors.secondary.calmBlue} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingLabel}>English</Text>
                  <Text style={styles.settingDescription}>Default language</Text>
                </View>
              </View>
              {language === 'en' && <Check size={18} color={colors.semantic.success} />}
            </TouchableOpacity>
          </View>
        </View>

        {/* Edit Button */}
        <View style={styles.section}>
          <TouchableOpacity 
            style={[styles.editButton, isEditing && styles.editButtonActive]} 
            onPress={() => setIsEditing(!isEditing)}
            activeOpacity={0.8}
          >
            <Text style={[styles.editButtonText, isEditing && styles.editButtonTextActive]}>
              {isEditing ? 'Cancel Editing' : 'Edit Profile'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Custom Modals */}
      <AlertModal
        visible={showComingSoonModal}
        title="Coming Soon"
        message="Dark mode will be available in a future update."
        onClose={() => setShowComingSoonModal(false)}
        type="info"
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
  saveButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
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
  settingDescription: {
    ...createTextStyle('caption'),
    color: colors.text.secondary,
  },
  textInput: {
    ...createTextStyle('body'),
    color: colors.text.primary,
    paddingVertical: spacing.xs,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  settingDivider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginLeft: 56, // Align with text content
  },
  editButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    ...shadows.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  editButtonActive: {
    backgroundColor: colors.semantic.success + '20',
    borderColor: colors.semantic.success + '50',
  },
  editButtonText: {
    ...createTextStyle('body'),
    color: colors.text.primary,
    fontWeight: typography.weights.bold,
  },
  editButtonTextActive: {
    color: colors.semantic.success,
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













