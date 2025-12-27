import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  ArrowLeft, 
  HelpCircle, 
  Mail, 
  MessageCircle, 
  BookOpen, 
  ChevronRight,
  ExternalLink,
  Phone,
  Clock,
  AlertTriangle,
  Globe
} from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useUserDataOptimized } from '@/hooks/useUserDataOptimized';
import { colors, typography, spacing, borderRadius, gradients, shadows } from '@/constants/designSystem';
import { createTextStyle, createGradientStyle } from '@/utils/styles';
import LoadingState from '@/components/LoadingState';
import AlertModal from '@/components/AlertModal';
import ConfirmationModal from '@/components/ConfirmationModal';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

export default function HelpCenterScreen() {
  const { user: authUser } = useAuth();
  const userId = authUser?.id;
  
  // Animated gradient values
  const gradientAnimation = useRef(new Animated.Value(0)).current;
  
  // Always call the hook, but pass undefined if no userId
  const {
    user,
    loading,
    error
  } = useUserDataOptimized(userId || undefined);

  // Modal states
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

  const handleEmailSupport = () => {
    const email = 'support@mindwell.com';
    const subject = 'Support Request';
    const body = `Hello,\n\nI need help with:\n\nUser ID: ${userId}\n\nPlease describe your issue here...`;
    
    Linking.openURL(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  const handleLiveChat = () => {
    // Feature not available yet - show coming soon message
    setShowComingSoonModal(true);
  };

  const handleFAQ = () => {
    // Feature not available yet - show coming soon message
    setShowComingSoonModal(true);
  };

  const handleUserGuide = () => {
    // Feature not available yet - show coming soon message
    setShowComingSoonModal(true);
  };

  const handleContactPhone = () => {
    // Feature not available yet - show coming soon message
    setShowComingSoonModal(true);
  };

  if (!userId) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Please log in to access help center.</Text>
      </View>
    );
  }

  if (loading) {
    return <LoadingState message="Loading help center" />;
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
        <Text style={styles.headerTitle}>Help Center</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Welcome Message */}
        <View style={styles.section}>
          <View style={styles.welcomeCard}>
            <View style={styles.welcomeIcon}>
              <HelpCircle size={32} color={colors.semantic.info} />
            </View>
            <View style={styles.welcomeContent}>
              <Text style={styles.welcomeTitle}>How can we help you?</Text>
              <Text style={styles.welcomeText}>
                We're here to support you on your mental health journey. Choose from the options below to get the help you need.
              </Text>
            </View>
          </View>
        </View>

        {/* Contact Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Support</Text>
          <View style={styles.settingsCard}>
            <TouchableOpacity 
              style={styles.settingItem} 
              onPress={handleEmailSupport}
              activeOpacity={0.7}
            >
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.semantic.info + '20' }]}>
                  <Mail size={20} color={colors.semantic.info} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingLabel}>Email Support</Text>
                  <Text style={styles.settingDescription}>Send us an email and we'll respond within 24 hours</Text>
                </View>
              </View>
              <ExternalLink size={18} color={colors.text.tertiary} />
            </TouchableOpacity>
            
            <View style={styles.settingDivider} />
            
            <TouchableOpacity 
              style={[styles.settingItem, styles.disabledSetting]} 
              onPress={handleLiveChat}
              activeOpacity={0.7}
            >
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.border.light }]}>
                  <MessageCircle size={20} color={colors.border.medium} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={[styles.settingLabel, styles.disabledText]}>Live Chat</Text>
                  <Text style={[styles.settingDescription, styles.disabledText]}>Coming soon</Text>
                </View>
              </View>
              <ChevronRight size={18} color={colors.border.medium} />
            </TouchableOpacity>
            
            <View style={styles.settingDivider} />
            
            <TouchableOpacity 
              style={[styles.settingItem, styles.disabledSetting]} 
              onPress={handleContactPhone}
              activeOpacity={0.7}
            >
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.border.light }]}>
                  <Phone size={20} color={colors.border.medium} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={[styles.settingLabel, styles.disabledText]}>Phone Support</Text>
                  <Text style={[styles.settingDescription, styles.disabledText]}>Coming soon</Text>
                </View>
              </View>
              <ChevronRight size={18} color={colors.border.medium} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Resources */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resources</Text>
          <View style={styles.settingsCard}>
            <TouchableOpacity 
              style={[styles.settingItem, styles.disabledSetting]} 
              onPress={handleFAQ}
              activeOpacity={0.7}
            >
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.border.light }]}>
                  <HelpCircle size={20} color={colors.border.medium} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={[styles.settingLabel, styles.disabledText]}>Frequently Asked Questions</Text>
                  <Text style={[styles.settingDescription, styles.disabledText]}>Coming soon</Text>
                </View>
              </View>
              <ChevronRight size={18} color={colors.border.medium} />
            </TouchableOpacity>
            
            <View style={styles.settingDivider} />
            
            <TouchableOpacity 
              style={[styles.settingItem, styles.disabledSetting]} 
              onPress={handleUserGuide}
              activeOpacity={0.7}
            >
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: colors.border.light }]}>
                  <BookOpen size={20} color={colors.border.medium} />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={[styles.settingLabel, styles.disabledText]}>User Guide</Text>
                  <Text style={[styles.settingDescription, styles.disabledText]}>Coming soon</Text>
                </View>
              </View>
              <ChevronRight size={18} color={colors.border.medium} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Support Hours */}
        <View style={styles.section}>
          <View style={styles.supportHoursCard}>
            <View style={styles.supportHoursIcon}>
              <Clock size={24} color={colors.semantic.info} />
            </View>
            <View style={styles.supportHoursContent}>
              <Text style={styles.supportHoursTitle}>Support Hours</Text>
              <View style={styles.supportHoursRow}>
                <Mail size={16} color={colors.text.secondary} />
                <Text style={styles.supportHoursText}>Email: 24/7 (response within 24 hours)</Text>
              </View>
              <View style={styles.supportHoursRow}>
                <MessageCircle size={16} color={colors.text.secondary} />
                <Text style={styles.supportHoursText}>Live Chat: Mon-Fri, 9 AM - 6 PM EST</Text>
              </View>
              <View style={styles.supportHoursRow}>
                <Phone size={16} color={colors.text.secondary} />
                <Text style={styles.supportHoursText}>Phone: Mon-Fri, 9 AM - 6 PM EST</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Emergency Notice */}
        <View style={styles.section}>
          <View style={styles.emergencyNotice}>
            <View style={styles.emergencyIcon}>
              <HelpCircle size={24} color={colors.semantic.error} />
            </View>
            <View style={styles.emergencyContent}>
              <Text style={styles.emergencyTitle}>Mental Health Emergency?</Text>
              <Text style={styles.emergencyIntroText}>
                If you're experiencing a mental health crisis, please contact emergency services immediately:
              </Text>
              <View style={styles.emergencyRow}>
                <AlertTriangle size={16} color={colors.semantic.error} />
                <Text style={styles.emergencyText}>Call 911 or your local emergency number</Text>
              </View>
              <View style={styles.emergencyRow}>
                <Phone size={16} color={colors.semantic.error} />
                <Text style={styles.emergencyText}>Umang Pakistan – Suicide Prevention Helpline: 042 3576 5951</Text>
              </View>
              
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Custom Modals */}
      <AlertModal
        visible={showComingSoonModal}
        title="Coming Soon"
        message="This feature will be available in a future update."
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
  welcomeCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    ...shadows.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  welcomeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.semantic.info + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  welcomeContent: {
    flex: 1,
  },
  welcomeTitle: {
    ...createTextStyle('h4'),
    color: colors.text.primary,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  welcomeText: {
    ...createTextStyle('body'),
    color: colors.text.secondary,
    lineHeight: 20,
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
  settingDivider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginLeft: 56, // Align with text content
  },
  supportHoursCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    ...shadows.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  supportHoursIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.semantic.info + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  supportHoursContent: {
    flex: 1,
  },
  supportHoursTitle: {
    ...createTextStyle('h4'),
    color: colors.text.primary,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  supportHoursText: {
    ...createTextStyle('body'),
    color: colors.text.secondary,
    lineHeight: 20,
  },
  supportHoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
    gap: spacing.xs,
  },
  emergencyNotice: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 2,
    borderColor: colors.semantic.error + '50',
    ...shadows.lg,
  },
  emergencyIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.semantic.error + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  emergencyContent: {
    flex: 1,
  },
  emergencyTitle: {
    ...createTextStyle('h4'),
    color: colors.semantic.error,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  emergencyIntroText: {
    ...createTextStyle('body'),
    color: colors.semantic.error + '90',
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  emergencyText: {
    ...createTextStyle('body'),
    color: colors.semantic.error + '90',
    lineHeight: 20,
  },
  emergencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: spacing.xs,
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


