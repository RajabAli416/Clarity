import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { colors, typography, spacing, borderRadius, gradients, shadows } from '@/constants/designSystem';
import { createTextStyle } from '@/utils/styles';
import { CheckCircle, AlertTriangle, ArrowRight } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');
const TERMS_ACCEPTED_KEY = '@terms_accepted';

export default function TermsScreen() {
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleAccept = async () => {
    if (!accepted) return;

    try {
      setLoading(true);
      await AsyncStorage.setItem(TERMS_ACCEPTED_KEY, 'true');
      // Small delay to ensure AsyncStorage is saved before navigation
      await new Promise(resolve => setTimeout(resolve, 100));
      // Navigate to home screen which will show the initial welcome screen
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Error saving terms acceptance:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={gradients.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.iconContainer}>
                <AlertTriangle size={32} color={colors.semantic.warning} />
              </View>
              <Text style={styles.title}>Terms & Conditions</Text>
              <Text style={styles.subtitle}>
                Please read and accept our terms to continue
              </Text>
            </View>

            {/* Important Notice */}
            <View style={styles.noticeCard}>
              <View style={styles.noticeHeader}>
                <AlertTriangle size={24} color={colors.semantic.error} />
                <Text style={styles.noticeTitle}>Important Notice</Text>
              </View>
              <Text style={styles.noticeText}>
                This application is designed to support mental wellness and provide educational resources. 
                It is <Text style={styles.boldText}>NOT a replacement</Text> for professional medical advice, 
                diagnosis, or treatment. If you are experiencing a mental health emergency, please contact 
                emergency services immediately.
              </Text>
            </View>

            {/* Terms Content */}
            <View style={styles.termsCard}>
              <Text style={styles.sectionTitle}>1. Medical Disclaimer</Text>
              <Text style={styles.termsText}>
                This app provides mental health support tools and educational content. It does not provide 
                medical, psychological, or psychiatric services. The content is for informational purposes 
                only and should not be used as a substitute for professional medical advice, diagnosis, 
                or treatment.
              </Text>

              <Text style={styles.sectionTitle}>2. Not a Crisis Service</Text>
              <Text style={styles.termsText}>
                This application is not designed for crisis intervention. If you are experiencing thoughts 
                of self-harm, suicide, or are in immediate danger, please contact emergency services 
                (911) or a crisis helpline immediately.
              </Text>

              <Text style={styles.sectionTitle}>3. User Responsibility</Text>
              <Text style={styles.termsText}>
                You are responsible for your use of this application. While we strive to provide accurate 
                and helpful information, you should consult with qualified healthcare professionals for 
                personalized medical advice and treatment.
              </Text>

              <Text style={styles.sectionTitle}>4. Data Privacy</Text>
              <Text style={styles.termsText}>
                We are committed to protecting your privacy. Your personal information and mental health 
                data will be stored securely and will not be shared with third parties without your 
                explicit consent, except as required by law.
              </Text>

              <Text style={styles.sectionTitle}>5. Limitation of Liability</Text>
              <Text style={styles.termsText}>
                The developers and providers of this application are not liable for any consequences 
                resulting from the use or misuse of this application. Use of this app is at your own risk.
              </Text>

              <Text style={styles.sectionTitle}>6. Age Requirements</Text>
              <Text style={styles.termsText}>
                This application is intended for users aged 13 and above. Users under 18 should have 
                parental or guardian supervision when using this application.
              </Text>

              <Text style={styles.sectionTitle}>7. Changes to Terms</Text>
              <Text style={styles.termsText}>
                We reserve the right to modify these terms at any time. Continued use of the application 
                after changes constitutes acceptance of the modified terms.
              </Text>

              <Text style={styles.sectionTitle}>8. Professional Help</Text>
              <Text style={styles.termsText}>
                We strongly encourage users to seek professional mental health support when needed. 
                This application is a supplement to, not a replacement for, professional care.
              </Text>
            </View>

            {/* Acceptance Checkbox */}
            <View style={styles.acceptanceContainer}>
              <TouchableOpacity
                style={styles.checkboxContainer}
                onPress={() => setAccepted(!accepted)}
                activeOpacity={0.7}
              >
                <View style={[styles.checkbox, accepted && styles.checkboxChecked]}>
                  {accepted && <CheckCircle size={20} color={colors.background.white} />}
                </View>
                <Text style={styles.acceptanceText}>
                  I have read and understood the terms and conditions. I acknowledge that this app 
                  is not a replacement for professional medical care.
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>

          {/* Accept Button */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.acceptButton, (!accepted || loading) && styles.buttonDisabled]}
              onPress={handleAccept}
              disabled={!accepted || loading}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={accepted ? ['#9370DB', '#8A8AAA'] : ['#CCCCCC', '#BBBBBB']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.buttonGradient}
              >
                <Text style={styles.acceptButtonText}>
                  {loading ? 'Loading...' : 'Accept & Continue'}
                </Text>
                {!loading && accepted && <ArrowRight size={20} color="#fff" />}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingTop: 60,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...createTextStyle('h1'),
    color: colors.text.inverse,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    ...createTextStyle('body'),
    color: colors.text.inverse,
    opacity: 0.9,
    textAlign: 'center',
  },
  noticeCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 2,
    borderColor: colors.border.light,
  },
  noticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.xs,
  },
  noticeTitle: {
    ...createTextStyle('h4'),
    color: colors.semantic.error,
    fontWeight: typography.weights.bold,
  },
  noticeText: {
    ...createTextStyle('body'),
    color: colors.text.primary,
    lineHeight: 22,
  },
  boldText: {
    fontWeight: typography.weights.bold,
    color: colors.semantic.error,
  },
  termsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.lg,
  },
  sectionTitle: {
    ...createTextStyle('h4'),
    color: colors.text.primary,
    fontWeight: typography.weights.bold,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  termsText: {
    ...createTextStyle('body'),
    color: colors.text.secondary,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  acceptanceContainer: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    ...shadows.sm,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border.medium,
    marginRight: spacing.md,
    marginTop: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.white,
  },
  checkboxChecked: {
    borderColor: colors.primary.pastelPurple,
    backgroundColor: colors.primary.pastelPurple,
  },
  acceptanceText: {
    ...createTextStyle('body'),
    color: colors.text.primary,
    flex: 1,
    lineHeight: 20,
  },
  buttonContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: 'transparent',
  },
  acceptButton: {
    borderRadius: 30,
    overflow: 'hidden',
    ...shadows.md,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  acceptButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: typography.weights.bold,
    marginRight: 8,
  },
});

