import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Dimensions,
  Platform,
  Animated,
  Easing,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  StyleSheet,
} from 'react-native';
import WheelPickerExpo from 'react-native-wheel-picker-expo';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/contexts/AuthContext';
import { useUserDataOptimized } from '@/hooks/useUserDataOptimized';
import { aiService, OnboardingData } from '@/services/aiService';
import { DatabaseService } from '@/services/databaseService';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChevronLeft, CheckCircle, Sparkles } from 'lucide-react-native';
import { onboardingTheme } from '@/utils/onboardingTheme';
import { colors, spacing, borderRadius, shadows } from '@/constants/designSystem';
import { createTextStyle } from '@/utils/styles';


export default function OnboardingScreen() {
  const { user: authUser, firebaseUser } = useAuth();
  const { updateUser } = useUserDataOptimized(authUser?.id || firebaseUser?.uid || '');

  // TESTING MODE: Bypass AI service for now
  const TESTING_MODE = true;

  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  // Debug authentication state
  console.log('Onboarding - authUser:', authUser);
  console.log('Onboarding - firebaseUser:', firebaseUser);
  console.log('Onboarding - userId:', authUser?.id || firebaseUser?.uid);
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({
    age: 25,
    gender: '',
    weight: 70,
    therapyGoal: '',
    physicalDistress: '',
    medications: '',
    professionalHelp: '',
    currentStress: 3,
    sleepQuality: '',
    concerns: [],
    currentMood: 5,
    stressLevel: 3,
    socialSupport: '',
    therapyExperience: '',
    goals: [],
  });

  // Animate step transitions
  useEffect(() => {
    animateStepTransition();
  }, [currentStep]);

  const animateStepTransition = () => {
    // Reset animations
    fadeAnim.setValue(0);
    slideAnim.setValue(50);
    scaleAnim.setValue(0.9);

    // Parallel animations for smooth entrance
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const steps = [
    { title: 'Gender', subtitle: 'How do you identify yourself?' },
    { title: 'Age', subtitle: 'What\'s your age?' },
    { title: 'Weight', subtitle: 'What\'s your weight?' },
    { title: 'Therapy Goal', subtitle: 'What\'s your main goal?' },
    { title: 'Physical Distress', subtitle: 'Any physical discomfort?' },
    { title: 'Medications', subtitle: 'Are you taking any medications?' },
    { title: 'Sleep Quality', subtitle: 'How\'s your sleep lately?' },
    { title: 'Professional Help', subtitle: 'Have you sought help before?' },
    { title: 'Current Stress', subtitle: 'How stressed do you feel?' },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      // Check if user is authenticated
      const userId = authUser?.id || firebaseUser?.uid;
      if (!userId) {
        console.error('No authenticated user found during onboarding completion');
        Alert.alert('Error', 'Please log in again to continue.');
        router.replace('/login');
        return;
      }

      console.log('Completing onboarding for user:', userId);

      let result;

      if (TESTING_MODE) {
        // BYPASS AI SERVICE FOR TESTING
        console.log('TESTING MODE: Bypassing AI service');
        result = {
          success: true,
          aiInsights: {
            profile_analysis: {
              patterns: ['Testing mode - AI service bypassed'],
              strengths: ['Completing assessment', 'Motivated to improve'],
              challenges: ['Sample challenge'],
              recommendations: ['Try our therapeutic games', 'Practice daily'],
            },
            generated_at: new Date().toISOString(),
            confidence_score: 0.8,
          },
          recommendedGames: [
            { gameId: 'emotion-bubbles', reason: 'Helpful for emotional awareness', priority: 1 },
            { gameId: 'mindful-garden', reason: 'Promotes relaxation', priority: 2 },
            { gameId: 'thought-sorter', reason: 'Builds cognitive flexibility', priority: 3 },
          ],
        };
      } else {
        // Use AI service instead of direct fetch
        result = await aiService.processOnboarding(userId, onboardingData);
      }

      console.log('AI service result:', result);

      // Update user with AI insights (always try to update, even if AI fails)
      try {
        await updateUser({
          onboardingCompleted: true,
          aiInsights: result.aiInsights,
          recommendedGames: result.recommendedGames,
        });
        console.log('User updated successfully');
      } catch (updateError) {
        console.error('Failed to update user with AI data:', updateError);
        // Try to update with just onboarding completion
        try {
          await updateUser({
            onboardingCompleted: true,
          });
          console.log('User updated with basic data');
        } catch (basicUpdateError) {
          console.error('Failed to update user with basic data:', basicUpdateError);
          throw basicUpdateError;
        }
      }

      // Refresh user data in AuthContext by reloading from Firestore
      // This ensures the navigation logic sees the updated onboardingCompleted status
      try {
        const updatedUserData = await DatabaseService.getUser(userId);
        if (updatedUserData) {
          // Update AuthContext user data
          // We'll use a flag in AsyncStorage to signal completion
          await AsyncStorage.setItem('@onboarding_just_completed', 'true');
        }
      } catch (refreshError) {
        console.warn('Failed to refresh user data:', refreshError);
        // Still continue even if refresh fails
        await AsyncStorage.setItem('@onboarding_just_completed', 'true');
      }

      // Show completion screen
      console.log('Showing completion screen');
      setShowCompletion(true);

    } catch (error) {
      console.error('Onboarding error:', error);
      Alert.alert('Error', 'Something went wrong during onboarding. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            <ScrollView
              style={onboardingTheme.genderSelectionContainer}
              contentContainerStyle={onboardingTheme.genderSelectionContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Assessment Header */}
              <View style={onboardingTheme.assessmentHeader}>
                <Text style={onboardingTheme.assessmentLabel}>Assessment</Text>
                <View style={onboardingTheme.progressContainer}>
                  <View
                    style={[
                      onboardingTheme.progressFill,
                      {
                        width: `${((currentStep + 1) / steps.length) * 100}%`,
                      }
                    ]}
                  />
                </View>
              </View>

              <Text style={onboardingTheme.title}>How do you identify yourself?</Text>

              <View style={onboardingTheme.genderOptions}>
                {/* Male Option */}
                <TouchableOpacity
                  style={[
                    onboardingTheme.genderOption,
                    onboardingData.gender === 'male' && onboardingTheme.genderOptionSelected
                  ]}
                  onPress={() => setOnboardingData({ ...onboardingData, gender: 'male' })}
                >
                  <View style={onboardingTheme.genderCardContent}>
                    <View style={onboardingTheme.genderLeftContent}>
                      <Text style={[
                        onboardingTheme.genderCardText,
                        onboardingData.gender === 'male' && onboardingTheme.genderCardTextSelected
                      ]}>
                        I am Male
                      </Text>
                      <Text style={onboardingTheme.genderSymbol}>♂</Text>
                    </View>
                    <Image
                      source={require('@/assets/images/guy_frolicking.453Z.png')}
                      style={onboardingTheme.genderCardImage}
                      resizeMode="contain"
                    />
                  </View>
                </TouchableOpacity>

                {/* Female Option */}
                <TouchableOpacity
                  style={[
                    onboardingTheme.genderOption,
                    onboardingData.gender === 'female' && onboardingTheme.genderOptionSelected
                  ]}
                  onPress={() => setOnboardingData({ ...onboardingData, gender: 'female' })}
                >
                  <View style={onboardingTheme.genderCardContent}>
                    <View style={onboardingTheme.genderLeftContent}>
                      <Text style={[
                        onboardingTheme.genderCardText,
                        onboardingData.gender === 'female' && onboardingTheme.genderCardTextSelected
                      ]}>
                        I am Female
                      </Text>
                      <Text style={onboardingTheme.genderSymbol}>♀</Text>
                    </View>
                    <Image
                      source={require('@/assets/images/girl_frolicking.460Z.png')}
                      style={onboardingTheme.genderCardImage}
                      resizeMode="contain"
                    />
                  </View>
                </TouchableOpacity>
              </View>

              {/* Prefer not to say */}
              <TouchableOpacity
                style={[
                  onboardingTheme.preferNotToSay,
                  onboardingData.gender === 'prefer-not-to-say' && onboardingTheme.preferNotToSaySelected
                ]}
                onPress={() => setOnboardingData({ ...onboardingData, gender: 'prefer-not-to-say' })}
              >
                <Text style={[
                  onboardingTheme.preferNotToSayText,
                  onboardingData.gender === 'prefer-not-to-say' && onboardingTheme.preferNotToSayTextSelected
                ]}>
                  Prefer not to say
                </Text>
              </TouchableOpacity>

              {/* Navigation Buttons */}
              {onboardingData.gender && (
                <View style={onboardingTheme.navigationButtons}>
                  {currentStep > 0 && (
                    <TouchableOpacity style={onboardingTheme.backButtonInline} onPress={handleBack}>
                      <ChevronLeft size={24} color="#9370DB" />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[onboardingTheme.continueButton, !currentStep && onboardingTheme.continueButtonFull]}
                    onPress={handleNext}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={onboardingTheme.continueText}>Continue</Text>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
          </KeyboardAvoidingView>
        );

      case 1:
        return (
          <View style={onboardingTheme.stepContainer}>
            {/* Assessment Header */}
            <View style={onboardingTheme.assessmentHeader}>
              <Text style={onboardingTheme.assessmentLabel}>Assessment</Text>
              <View style={onboardingTheme.progressContainer}>
                <View
                  style={[
                    onboardingTheme.progressFill,
                    {
                      width: `${((currentStep + 1) / steps.length) * 100}%`,
                    }
                  ]}
                />
              </View>
            </View>

            <Text style={onboardingTheme.title}>Please tell us your current age</Text>

            <View style={onboardingTheme.ageWheelContainer}>
              <WheelPickerExpo
                backgroundColor={colors.neutral.lightSand}
                height={280}
                width={140}
                initialSelectedIndex={onboardingData.age - 13}
                items={Array.from({ length: 83 }, (_, i) => ({ label: (i + 13).toString(), value: i + 13 }))}
                onChange={({ item }: { item: { label: string; value: number } }) => setOnboardingData({ ...onboardingData, age: item.value })}
                selectedStyle={{
                  borderColor: colors.secondary.softTeal,
                  borderWidth: 2,
                }}
              />
            </View>

            {/* Navigation Buttons */}
            <View style={[onboardingTheme.navigationButtons, { marginTop: 5, marginBottom: 20 }]}>
              {currentStep > 0 && (
                <TouchableOpacity style={onboardingTheme.backButtonInline} onPress={handleBack}>
                  <ChevronLeft size={24} color="#9370DB" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={onboardingTheme.continueButton}
                onPress={handleNext}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={onboardingTheme.continueText}>Continue</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        );

      case 2:
        return (
          <View style={onboardingTheme.stepContainer}>
            {/* Assessment Header */}
            <View style={onboardingTheme.assessmentHeader}>
              <Text style={onboardingTheme.assessmentLabel}>Assessment</Text>
              <View style={onboardingTheme.progressContainer}>
                <View
                  style={[
                    onboardingTheme.progressFill,
                    {
                      width: `${((currentStep + 1) / steps.length) * 100}%`,
                    }
                  ]}
                />
              </View>
            </View>

            <Text style={onboardingTheme.title}>What's your weight?</Text>

            <View style={onboardingTheme.weightWheelContainer}>
              <View style={onboardingTheme.weightWheelWithLabel}>
                <WheelPickerExpo
                  backgroundColor={colors.neutral.lightSand}
                  height={280}
                  width={140}
                  initialSelectedIndex={onboardingData.weight - 40}
                  items={Array.from({ length: 81 }, (_, i) => ({ label: `${i + 40}`, value: i + 40 }))}
                  onChange={({ item }: { item: { label: string; value: number } }) => setOnboardingData({ ...onboardingData, weight: item.value })}
                  selectedStyle={{
                    borderColor: colors.secondary.softTeal,
                    borderWidth: 2,
                  }}
                />
                <Text style={onboardingTheme.weightUnitLabel}>kg</Text>
              </View>
            </View>

            {/* Navigation Buttons */}
            <View style={[onboardingTheme.navigationButtons, { marginTop: 10, marginBottom: 20 }]}>
              {currentStep > 0 && (
                <TouchableOpacity style={onboardingTheme.backButtonInline} onPress={handleBack}>
                  <ChevronLeft size={24} color="#9370DB" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={onboardingTheme.continueButton}
                onPress={handleNext}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={onboardingTheme.continueText}>Continue</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        );

      case 3:
        return (
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            <ScrollView
              style={onboardingTheme.stepContainer}
              contentContainerStyle={onboardingTheme.stepContainerContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Assessment Header */}
              <View style={onboardingTheme.assessmentHeader}>
                <Text style={onboardingTheme.assessmentLabel}>Assessment</Text>
                <View style={onboardingTheme.progressContainer}>
                  <View
                    style={[
                      onboardingTheme.progressFill,
                      {
                        width: `${((currentStep + 1) / steps.length) * 100}%`,
                      }
                    ]}
                  />
                </View>
              </View>

              <Text style={onboardingTheme.title}>What's your main therapy goal?</Text>

              <View style={onboardingTheme.goalOptions}>
                {[
                  'Reduce stress or anxiety',
                  'Improve mood',
                  'Sleep better',
                  'Build confidence',
                  'Improve focus'
                ].map((goal) => (
                  <TouchableOpacity
                    key={goal}
                    style={[
                      onboardingTheme.optionButton,
                      onboardingData.therapyGoal === goal && onboardingTheme.optionButtonSelected
                    ]}
                    activeOpacity={1}
                    onPress={() => setOnboardingData({ ...onboardingData, therapyGoal: goal })}
                  >
                    <Text style={[
                      onboardingTheme.optionText,
                      onboardingData.therapyGoal === goal && onboardingTheme.optionTextSelected
                    ]}>
                      {goal}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Navigation Buttons */}
              <View style={onboardingTheme.navigationButtons}>
                {currentStep > 0 && (
                  <TouchableOpacity style={onboardingTheme.backButtonInline} onPress={handleBack}>
                    <ChevronLeft size={24} color="#9370DB" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={[onboardingTheme.continueButton, !currentStep && onboardingTheme.continueButtonFull]}
                  onPress={handleNext}
                  disabled={loading || !onboardingData.therapyGoal}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={onboardingTheme.continueText}>Continue</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        );

      case 4:
        return (
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            <ScrollView
              style={onboardingTheme.stepContainer}
              contentContainerStyle={onboardingTheme.stepContainerContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Assessment Header */}
              <View style={onboardingTheme.assessmentHeader}>
                <Text style={onboardingTheme.assessmentLabel}>Assessment</Text>
                <View style={onboardingTheme.progressContainer}>
                  <View
                    style={[
                      onboardingTheme.progressFill,
                      { width: `${((currentStep + 1) / 9) * 100}%` }
                    ]}
                  />
                </View>
              </View>

              {/* Question Title */}
              <Text style={onboardingTheme.title}>Any physical distress?</Text>

              {/* Physical Distress Options */}
              <View style={onboardingTheme.goalOptions}>
                <TouchableOpacity
                  style={[
                    onboardingTheme.optionButton,
                    onboardingData.physicalDistress === 'Not at all' && onboardingTheme.optionButtonSelected
                  ]}
                  activeOpacity={1}
                  onPress={() => setOnboardingData({ ...onboardingData, physicalDistress: 'Not at all' })}
                >
                  <Text style={[
                    onboardingTheme.optionText,
                    onboardingData.physicalDistress === 'Not at all' && onboardingTheme.optionTextSelected
                  ]}>
                    Not at all
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    onboardingTheme.optionButton,
                    onboardingData.physicalDistress === 'Yes, in one or multiple places' && onboardingTheme.optionButtonSelected
                  ]}
                  activeOpacity={1}
                  onPress={() => setOnboardingData({ ...onboardingData, physicalDistress: 'Yes, in one or multiple places' })}
                >
                  <Text style={[
                    onboardingTheme.optionText,
                    onboardingData.physicalDistress === 'Yes, in one or multiple places' && onboardingTheme.optionTextSelected
                  ]}>
                    Yes, in one or multiple places
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Navigation Buttons */}
              {onboardingData.physicalDistress && (
                <View style={onboardingTheme.navigationButtons}>
                  {currentStep > 0 && (
                    <TouchableOpacity style={onboardingTheme.backButtonInline} onPress={handleBack}>
                      <ChevronLeft size={24} color="#9370DB" />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[onboardingTheme.continueButton, !currentStep && onboardingTheme.continueButtonFull]}
                    onPress={handleNext}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={onboardingTheme.continueText}>Continue</Text>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
          </KeyboardAvoidingView>
        );

      case 5:
        return (
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            <ScrollView
              style={onboardingTheme.stepContainer}
              contentContainerStyle={onboardingTheme.stepContainerContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Assessment Header */}
              <View style={onboardingTheme.assessmentHeader}>
                <Text style={onboardingTheme.assessmentLabel}>Assessment</Text>
                <View style={onboardingTheme.progressContainer}>
                  <View
                    style={[
                      onboardingTheme.progressFill,
                      { width: `${((currentStep + 1) / 9) * 100}%` }
                    ]}
                  />
                </View>
              </View>

              {/* Question Title */}
              <Text style={onboardingTheme.title}>Are you taking any medications?</Text>

              {/* Medications Options */}
              <View style={onboardingTheme.goalOptions}>
                {['Prescribed', 'Over the counter', 'Not taking any', 'Prefer not to say'].map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      onboardingTheme.optionButton,
                      onboardingData.medications === option && onboardingTheme.optionButtonSelected
                    ]}
                    activeOpacity={1}
                    onPress={() => setOnboardingData({ ...onboardingData, medications: option })}
                  >
                    <Text style={[
                      onboardingTheme.optionText,
                      onboardingData.medications === option && onboardingTheme.optionTextSelected
                    ]}>
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Navigation Buttons */}
              {onboardingData.medications && (
                <View style={onboardingTheme.navigationButtons}>
                  {currentStep > 0 && (
                    <TouchableOpacity style={onboardingTheme.backButtonInline} onPress={handleBack}>
                      <ChevronLeft size={24} color="#9370DB" />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[onboardingTheme.continueButton, !currentStep && onboardingTheme.continueButtonFull]}
                    onPress={handleNext}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={onboardingTheme.continueText}>Continue</Text>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
          </KeyboardAvoidingView>
        );

      case 6:
        return (
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            <ScrollView
              style={onboardingTheme.stepContainer}
              contentContainerStyle={onboardingTheme.stepContainerContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Assessment Header */}
              <View style={onboardingTheme.assessmentHeader}>
                <Text style={onboardingTheme.assessmentLabel}>Assessment</Text>
                <View style={onboardingTheme.progressContainer}>
                  <View
                    style={[
                      onboardingTheme.progressFill,
                      { width: `${((currentStep + 1) / 9) * 100}%` }
                    ]}
                  />
                </View>
              </View>

              {/* Question Title */}
              <Text style={onboardingTheme.title}>How is your sleep quality lately?</Text>

              {/* Sleep Quality Options */}
              <View style={onboardingTheme.goalOptions}>
                {['3 hrs', '4 hrs', '5 hrs', '6 hrs', '7 hrs', '8+ hrs'].map((hours) => (
                  <TouchableOpacity
                    key={hours}
                    style={[
                      onboardingTheme.optionButton,
                      onboardingData.sleepQuality === hours && onboardingTheme.optionButtonSelected
                    ]}
                    activeOpacity={1}
                    onPress={() => setOnboardingData({ ...onboardingData, sleepQuality: hours })}
                  >
                    <Text style={[
                      onboardingTheme.optionText,
                      onboardingData.sleepQuality === hours && onboardingTheme.optionTextSelected
                    ]}>
                      {hours}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Navigation Buttons */}
              <View style={onboardingTheme.navigationButtons}>
                {currentStep > 0 && (
                  <TouchableOpacity style={onboardingTheme.backButtonInline} onPress={handleBack}>
                    <ChevronLeft size={24} color="#9370DB" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={onboardingTheme.continueButton}
                  onPress={handleNext}
                  disabled={loading || !onboardingData.sleepQuality}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={onboardingTheme.continueText}>Continue</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        );

      case 7:
        return (
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            <ScrollView
              style={onboardingTheme.stepContainer}
              contentContainerStyle={onboardingTheme.stepContainerContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Assessment Header */}
              <View style={onboardingTheme.assessmentHeader}>
                <Text style={onboardingTheme.assessmentLabel}>Assessment</Text>
                <View style={onboardingTheme.progressContainer}>
                  <View
                    style={[
                      onboardingTheme.progressFill,
                      { width: `${((currentStep + 1) / 9) * 100}%` }
                    ]}
                  />
                </View>
              </View>

              {/* Question Title */}
              <Text style={onboardingTheme.title}>Have you ever sought professional help before?</Text>

              {/* Professional Help Options */}
              <View style={onboardingTheme.goalOptions}>
                <TouchableOpacity
                  style={[
                    onboardingTheme.optionButton,
                    onboardingData.professionalHelp === 'Yes' && onboardingTheme.optionButtonSelected
                  ]}
                  activeOpacity={1}
                  onPress={() => setOnboardingData({ ...onboardingData, professionalHelp: 'Yes' })}
                >
                  <Text style={[
                    onboardingTheme.optionText,
                    onboardingData.professionalHelp === 'Yes' && onboardingTheme.optionTextSelected
                  ]}>
                    Yes
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    onboardingTheme.optionButton,
                    onboardingData.professionalHelp === 'No' && onboardingTheme.optionButtonSelected
                  ]}
                  activeOpacity={1}
                  onPress={() => setOnboardingData({ ...onboardingData, professionalHelp: 'No' })}
                >
                  <Text style={[
                    onboardingTheme.optionText,
                    onboardingData.professionalHelp === 'No' && onboardingTheme.optionTextSelected
                  ]}>
                    No
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Navigation Buttons */}
              {onboardingData.professionalHelp && (
                <View style={onboardingTheme.navigationButtons}>
                  {currentStep > 0 && (
                    <TouchableOpacity style={onboardingTheme.backButtonInline} onPress={handleBack}>
                      <ChevronLeft size={24} color="#9370DB" />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[onboardingTheme.continueButton, !currentStep && onboardingTheme.continueButtonFull]}
                    onPress={handleNext}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={onboardingTheme.continueText}>Continue</Text>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
          </KeyboardAvoidingView>
        );

      case 8:
        return (
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            <ScrollView
              style={onboardingTheme.stepContainer}
              contentContainerStyle={onboardingTheme.stepContainerContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Assessment Header */}
              <View style={onboardingTheme.assessmentHeader}>
                <Text style={onboardingTheme.assessmentLabel}>Assessment</Text>
                <View style={onboardingTheme.progressContainer}>
                  <View
                    style={[
                      onboardingTheme.progressFill,
                      { width: `${((currentStep + 1) / 9) * 100}%` }
                    ]}
                  />
                </View>
              </View>

              {/* Question Title */}
              <Text style={onboardingTheme.title}>How stressed do you feel right now?</Text>

              {/* Stress Level Options */}
              <View style={onboardingTheme.goalOptions}>
                {[1, 2, 3, 4, 5].map((level) => (
                  <TouchableOpacity
                    key={level}
                    style={[
                      onboardingTheme.optionButton,
                      onboardingData.currentStress === level && onboardingTheme.optionButtonSelected
                    ]}
                    activeOpacity={1}
                    onPress={() => setOnboardingData({ ...onboardingData, currentStress: level })}
                  >
                    <Text style={[
                      onboardingTheme.optionText,
                      onboardingData.currentStress === level && onboardingTheme.optionTextSelected
                    ]}>
                      {level === 1 ? 'Very Low' :
                        level === 2 ? 'Low' :
                          level === 3 ? 'Moderate' :
                            level === 4 ? 'High' : 'Very High'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Navigation Buttons */}
              <View style={onboardingTheme.navigationButtons}>
                {currentStep > 0 && (
                  <TouchableOpacity style={onboardingTheme.backButtonInline} onPress={handleBack}>
                    <ChevronLeft size={24} color="#9370DB" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={onboardingTheme.continueButton}
                  onPress={handleNext}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={onboardingTheme.continueText}>Continue</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        );

      default:
        return null;
    }
  };

  // Completion screen animation
  const completionFadeAnim = useRef(new Animated.Value(0)).current;
  const completionScaleAnim = useRef(new Animated.Value(0.8)).current;
  const sparkleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (showCompletion) {
      // Animate completion screen in
      Animated.parallel([
        Animated.timing(completionFadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(completionScaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.sequence([
            Animated.timing(sparkleAnim, {
              toValue: 1,
              duration: 2000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(sparkleAnim, {
              toValue: 0,
              duration: 2000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ])
        ),
      ]).start();
    }
  }, [showCompletion]);

  const handleGoToHome = () => {
    router.replace('/(tabs)');
  };

  if (showCompletion) {
    const sparkleRotation = sparkleAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    });

    return (
      <View style={styles.completionScreen}>
        <Animated.View
          style={[{
            flex: 1,
            opacity: completionFadeAnim,
            transform: [{ scale: completionScaleAnim }],
            justifyContent: 'center',
            alignItems: 'center',
            padding: 24,
          }]}
        >
          <LinearGradient
            colors={['#80DEEA', '#4DB6AC', '#26A69A']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
          />

          {/* Sparkles Animation */}
          <Animated.View
            style={{
              position: 'absolute',
              top: 100,
              right: 60,
              transform: [{ rotate: sparkleRotation }],
            }}
          >
            <Sparkles size={40} color="#FFFFFF" opacity={0.7} />
          </Animated.View>
          <Animated.View
            style={{
              position: 'absolute',
              top: 200,
              left: 50,
              transform: [{ rotate: sparkleRotation }],
            }}
          >
            <Sparkles size={30} color="#FFFFFF" opacity={0.5} />
          </Animated.View>
          <Animated.View
            style={{
              position: 'absolute',
              bottom: 200,
              right: 80,
              transform: [{ rotate: sparkleRotation }],
            }}
          >
            <Sparkles size={35} color="#FFFFFF" opacity={0.6} />
          </Animated.View>

          {/* Main Content */}
          <View style={{ alignItems: 'center', marginBottom: 48 }}>
            <View
              style={{
                width: 140,
                height: 140,
                borderRadius: 70,
                backgroundColor: '#FFFFFF',
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: spacing.xl,
                ...shadows.large,
              }}
            >
              <CheckCircle size={72} color={colors.secondary.softTeal} fill="#FFFFFF" strokeWidth={3} />
            </View>

            <Text
              style={[
                createTextStyle('h1'),
                {
                  color: '#FFFFFF',
                  marginBottom: spacing.md,
                  textAlign: 'center',
                  fontSize: 40,
                  fontWeight: '700',
                }
              ]}
            >
              You're All Set!
            </Text>

            <Text
              style={[
                createTextStyle('body'),
                {
                  color: '#FFFFFF',
                  textAlign: 'center',
                  opacity: 0.95,
                  paddingHorizontal: spacing.xl,
                  fontSize: 18,
                  lineHeight: 28,
                }
              ]}
            >
              Your personalized journey to better mental health starts now.
            </Text>
          </View>

          <TouchableOpacity
            style={{
              backgroundColor: '#FFFFFF',
              paddingVertical: spacing.md + 4,
              paddingHorizontal: spacing.xxl,
              borderRadius: borderRadius.full,
              ...shadows.large,
              minWidth: 200,
            }}
            onPress={handleGoToHome}
            activeOpacity={0.8}
          >
            <Text
              style={[
                createTextStyle('button'),
                {
                  color: colors.secondary.softTeal,
                  fontSize: 18,
                  fontWeight: '600',
                  textAlign: 'center',
                }
              ]}
            >
              Get Started
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={onboardingTheme.screen}>
      <Animated.View
        style={[{
          flex: 1,
          opacity: fadeAnim,
          transform: [
            { translateY: slideAnim },
            { scale: scaleAnim }
          ]
        }]}
      >
        {renderStep()}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  completionScreen: {
    flex: 1,
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
