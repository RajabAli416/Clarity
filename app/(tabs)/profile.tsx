import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
  Animated,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { User, Settings, Bell, Shield, CircleHelp as HelpCircle, LogOut, ChevronRight, Heart, Award, Calendar, Brain, TrendingUp, Sparkles, Star, Target, Zap } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useUserDataOptimized } from '@/hooks/useUserDataOptimized';
import { useIsFocused } from '@react-navigation/native';
import { DatabaseService } from '@/services/databaseService';
import { NotificationService } from '@/services/notificationService';
import { colors, typography, spacing, borderRadius, gradients, shadows } from '@/constants/designSystem';
import { createTextStyle, createGradientStyle } from '@/utils/styles';
import LoadingState from '@/components/LoadingState';
import SwipeableTabScreen from '@/components/SwipeableTabScreen';
import { router } from 'expo-router';
import ConfirmationModal from '@/components/ConfirmationModal';
import AlertModal from '@/components/AlertModal';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;

export default function ProfileScreen() {
  const { user: authUser, logout } = useAuth();
  const userId = authUser?.id;
  const isFocused = useIsFocused();
  
  // Animated gradient values
  const gradientAnimation = useRef(new Animated.Value(0)).current;
  const sparkleAnim = useRef(new Animated.Value(0)).current;
  const contentFadeAnim = useRef(new Animated.Value(0)).current;
  
  // Always call the hook, but pass undefined if no userId
  const {
    user,
    userProgress,
    gameSessions,
    moodHistory,
    achievements,
    weeklyStats,
    loading,
    error,
    refreshData
  } = useUserDataOptimized(userId || undefined);

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refreshData();
    } finally {
      setRefreshing(false);
    }
  }, [refreshData]);

  const [notifications, setNotifications] = useState(user?.preferences?.notifications ?? true);
  const [moodTracking, setMoodTracking] = useState(user?.preferences?.moodTracking ?? true);
  
  // Modal states
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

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

    Animated.loop(
      Animated.sequence([
        Animated.timing(sparkleAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(sparkleAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Fade in content when loading is done
  useEffect(() => {
    if (!loading) {
      Animated.timing(contentFadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
    }
  }, [loading, contentFadeAnim]);

  // Fade in content when tab comes into focus (on tab switch)
  useEffect(() => {
    if (isFocused && !loading) {
      contentFadeAnim.setValue(0);
      requestAnimationFrame(() => {
        Animated.timing(contentFadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }).start();
      });
    }
  }, [isFocused, loading, contentFadeAnim]);

  // Derived, real-time safe values
  const completedSessionsCount = (gameSessions || []).filter(s => s?.completed).length;
  const gamesPlayedDisplay = (userProgress?.totalGamesPlayed && userProgress.totalGamesPlayed > 0)
    ? userProgress.totalGamesPlayed
    : completedSessionsCount;

  const avgMoodRecent = (() => {
    if (!moodHistory || moodHistory.length === 0) return '0.0';
    // Use latest 7 entries by timestamp
    const sorted = [...moodHistory].sort((a: any, b: any) => {
      const da = new Date(a.date || a.createdAt || 0).getTime();
      const db = new Date(b.date || b.createdAt || 0).getTime();
      return db - da;
    });
    const recent = sorted.slice(0, 7);
    if (recent.length === 0) return '0.0';
    const avg = recent.reduce((sum: number, m: any) => sum + (m.mood || 0), 0) / recent.length;
    return avg.toFixed(1);
  })();

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = async () => {
    setShowLogoutModal(false);
    try {
      await logout();
    } catch (error) {
      setErrorMessage('Failed to log out. Please try again.');
      setShowErrorModal(true);
    }
  };

  const handleNotificationToggle = async (value: boolean) => {
    try {
      setNotifications(value);
      await DatabaseService.updateUser(userId, {
        preferences: {
          ...user?.preferences,
          notifications: value
        }
      });
      if (value) {
        await NotificationService.scheduleDailyMoodReminder({ hour: 20, minute: 0 });
      } else {
        await NotificationService.cancelAll();
      }
    } catch (error) {
      console.error('Notification toggle error:', error);
      setErrorMessage('Failed to update notification settings');
      setShowErrorModal(true);
      setNotifications(!value); // Revert on error
    }
  };

  const handleMoodTrackingToggle = async (value: boolean) => {
    try {
      setMoodTracking(value);
      await DatabaseService.updateUser(userId, {
        preferences: {
          ...user?.preferences,
          moodTracking: value
        }
      });
    } catch (error) {
      console.error('Mood tracking toggle error:', error);
      setErrorMessage('Failed to update mood tracking settings');
      setShowErrorModal(true);
      setMoodTracking(!value); // Revert on error
    }
  };

  // Navigation handlers
  const handleSettingsPress = () => {
    router.push('/settings');
  };

  const handlePrivacySecurityPress = () => {
    router.push('/privacy-security');
  };

  const handleHelpCenterPress = () => {
    router.push('/help-center');
  };

  // Redirect to login if user is not logged in
  useEffect(() => {
    if (!userId && !loading) {
      router.replace('/login');
    }
  }, [userId, loading]);

  if (!userId) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Please log in to view your profile.</Text>
      </View>
    );
  }

  if (loading) {
    return <LoadingState message="Loading your profile" />;
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <SwipeableTabScreen currentTab="profile">
    <Animated.View style={[styles.container, { opacity: contentFadeAnim }]}>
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

      <ScrollView 
        style={styles.scrollContainer} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#6366f1"
            colors={['#6366f1']}
          />
        }
      >
        {/* Enhanced Header - All Content */}
        <View style={styles.header}>
          <View style={styles.profileSection}>
            <View style={styles.avatar}>
              <User size={40} color="#fff" />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name || 'User'}</Text>
              <Text style={styles.profileEmail}>{user?.email || 'user@example.com'}</Text>
            </View>
            <Animated.View style={[styles.sparkleContainer, { opacity: sparkleAnim }]}>
              <Sparkles size={28} color="#FFD700" />
            </Animated.View>
          </View>
          
          {/* Enhanced Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <TrendingUp size={22} color="#FFD700" />
              </View>
              <Text style={styles.statNumber}>{weeklyStats?.streak || 0}</Text>
              <Text style={styles.statLabel} numberOfLines={1}>Day Streak</Text>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Award size={22} color="#FFD700" />
              </View>
              <Text style={styles.statNumber}>{achievements.length}</Text>
              <Text style={styles.statLabel} numberOfLines={1}>Achievements</Text>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Brain size={22} color="#FFD700" />
              </View>
              <Text style={styles.statNumber}>{userProgress?.level || 1}</Text>
              <Text style={styles.statLabel} numberOfLines={1}>Level</Text>
            </View>
          </View>

          {/* Quick Stats Cards */}
          <View style={styles.quickStatsSection}>
            <View style={styles.quickStatsCard}>
              <View style={styles.quickStatItem}>
                <View style={[styles.quickStatIcon, { backgroundColor: colors.semantic.success + '20' }]}>
                  <Target size={20} color={colors.semantic.success} />
                </View>
                <Text style={styles.quickStatNumber}>{gamesPlayedDisplay}</Text>
                <Text style={styles.quickStatLabel}>Games Played</Text>
              </View>
              <View style={styles.quickStatDivider} />
              <View style={styles.quickStatItem}>
                <View style={[styles.quickStatIcon, { backgroundColor: colors.semantic.info + '20' }]}>
                  <Zap size={20} color={colors.semantic.info} />
                </View>
                <Text style={styles.quickStatNumber}>{avgMoodRecent}</Text>
                <Text style={styles.quickStatLabel}>Avg Mood</Text>
              </View>
            </View>
          </View>

          {/* Settings Sections */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preferences</Text>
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
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Account</Text>
            <View style={styles.settingsCard}>
              <TouchableOpacity style={styles.settingItem} activeOpacity={0.7} onPress={handleSettingsPress}>
                <View style={styles.settingLeft}>
                  <View style={[styles.settingIcon, { backgroundColor: colors.primary.pastelPurple + '20' }]}>
                    <Settings size={20} color={colors.primary.pastelPurple} />
                  </View>
                  <View style={styles.settingTextContainer}>
                    <Text style={styles.settingLabel}>Settings</Text>
                    <Text style={styles.settingDescription}>Manage your account preferences</Text>
                  </View>
                </View>
                <ChevronRight size={18} color={colors.text.tertiary} />
              </TouchableOpacity>
              
              <View style={styles.settingDivider} />
              
              <TouchableOpacity style={styles.settingItem} activeOpacity={0.7} onPress={handlePrivacySecurityPress}>
                <View style={styles.settingLeft}>
                  <View style={[styles.settingIcon, { backgroundColor: colors.semantic.warning + '20' }]}>
                    <Shield size={20} color={colors.semantic.warning} />
                  </View>
                  <View style={styles.settingTextContainer}>
                    <Text style={styles.settingLabel}>Privacy & Security</Text>
                    <Text style={styles.settingDescription}>Control your data and privacy</Text>
                  </View>
                </View>
                <ChevronRight size={18} color={colors.text.tertiary} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Support</Text>
            <View style={styles.settingsCard}>
              <TouchableOpacity style={styles.settingItem} activeOpacity={0.7} onPress={handleHelpCenterPress}>
                <View style={styles.settingLeft}>
                  <View style={[styles.settingIcon, { backgroundColor: colors.secondary.calmBlue + '20' }]}>
                    <HelpCircle size={20} color={colors.secondary.calmBlue} />
                  </View>
                  <View style={styles.settingTextContainer}>
                    <Text style={styles.settingLabel}>Help Center</Text>
                    <Text style={styles.settingDescription}>Get help and support</Text>
                  </View>
                </View>
                <ChevronRight size={18} color={colors.text.tertiary} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.8}>
              <View style={styles.logoutIconContainer}>
                <LogOut size={20} color={colors.semantic.error} />
              </View>
              <Text style={styles.logoutText}>Log Out</Text>
            </TouchableOpacity>
          </View>
        </View>

      <View style={styles.bottomSpacing} />
      </ScrollView>
    </Animated.View>

    {/* Custom Modals */}
    <ConfirmationModal
      visible={showLogoutModal}
      title="Log Out"
      message="Are you sure you want to log out?"
      confirmText="Log Out"
      cancelText="Cancel"
      onConfirm={confirmLogout}
      onCancel={() => setShowLogoutModal(false)}
      destructive
    />

    <AlertModal
      visible={showErrorModal}
      title="Error"
      message={errorMessage}
      onClose={() => setShowErrorModal(false)}
      type="error"
    />
    </SwipeableTabScreen>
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
  scrollContainer: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: isSmallScreen ? 16 : spacing.lg,
    paddingBottom: spacing['2xl'],
    ...shadows.lg,
    backgroundColor: 'transparent',
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing['2xl'],
  },
  avatar: {
    width: isSmallScreen ? 60 : 80,
    height: isSmallScreen ? 60 : 80,
    borderRadius: isSmallScreen ? 30 : 40,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    ...shadows.md,
  },
  profileInfo: {
    marginLeft: spacing.lg,
    flex: 1,
  },
  profileName: {
    ...createTextStyle('h2'),
    color: colors.text.primary,
    marginBottom: spacing.xs,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  profileEmail: {
    ...createTextStyle('bodySmall'),
    color: colors.text.secondary,
    fontWeight: typography.weights.medium,
  },
  sparkleContainer: {
    padding: spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: isSmallScreen ? 8 : spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: borderRadius.xl,
    padding: isSmallScreen ? 12 : spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    ...shadows.sm,
    minWidth: 80,
  },
  statIconContainer: {
    marginBottom: spacing.sm,
  },
  statNumber: {
    ...createTextStyle('h3'),
    color: colors.text.primary,
    marginBottom: spacing.xs,
    fontWeight: typography.weights.bold,
  },
  statLabel: {
    ...createTextStyle('caption'),
    color: colors.text.secondary,
    fontWeight: typography.weights.semiBold,
    textAlign: 'center',
  },
  quickStatsSection: {
    paddingHorizontal: isSmallScreen ? 16 : spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  quickStatsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: borderRadius.xl,
    padding: isSmallScreen ? 12 : spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    ...shadows.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  quickStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  quickStatIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  quickStatNumber: {
    ...createTextStyle('h4'),
    color: colors.text.primary,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  quickStatLabel: {
    ...createTextStyle('caption'),
    color: colors.text.secondary,
    textAlign: 'center',
  },
  quickStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border.light,
    marginHorizontal: spacing.lg,
  },
  section: {
    paddingHorizontal: isSmallScreen ? 16 : spacing.lg,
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
    padding: isSmallScreen ? 12 : spacing.lg,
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
  settingDivider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginLeft: 56, // Align with text content
  },
  logoutButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
    borderWidth: 2,
    borderColor: colors.semantic.error + '30',
  },
  logoutIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.semantic.error + '10',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  logoutText: {
    ...createTextStyle('body'),
    color: colors.semantic.error,
    fontWeight: typography.weights.bold,
  },
  bottomSpacing: {
    height: 100, // Increased to account for tab bar height
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
  },
  loadingText: {
    marginTop: spacing.md,
    ...createTextStyle('body'),
    color: colors.text.secondary,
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
});