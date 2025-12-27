import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  TextInput,
  Animated,
  Image,
  RefreshControl,
} from 'react-native';
import { useFocusEffect, useNavigation, useIsFocused } from '@react-navigation/native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  Play, 
  TrendingUp, 
  Calendar, 
  Lightbulb,
  ChevronRight,
  Eye,
  MoreHorizontal,
  Heart,
  Square,
  CheckCircle,
  Sparkles,
  Target,
  Compass,
  Brain as Brain2,
  Shuffle,
  ArrowRight,
  BookOpen,
  Gamepad2,
  Info,
  HelpCircle,
  User,
  Smile,
  Puzzle,
  HandPointer
} from 'lucide-react-native';
import { useUserDataOptimized } from '@/hooks/useUserDataOptimized';
import { useAuth } from '@/contexts/AuthContext';
import { GAMES } from '@/constants/games';
import { colors, typography, spacing, borderRadius, shadows, gradients, moodColors, animationGradients } from '@/constants/designSystem';
import { commonStyles, createGradientStyle } from '@/utils/styles';
import { textStyles } from '@/utils/textStyles';
import { createTextStyle } from '@/utils/styles';
import LoadingState from '@/components/LoadingState';
import SwipeableTabScreen from '@/components/SwipeableTabScreen';
import { MoodEntry } from '@/types/user';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;

type OnboardingScreen = 'initial' | 'tutorial' | 'choice' | 'home';

// Initial Onboarding Screen - "Ready to begin?"
function InitialOnboardingScreen({ onStartJourney }: { onStartJourney: () => void }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <SwipeableTabScreen currentTab="index">
      <Animated.View style={[onboardingStyles.container, { opacity: fadeAnim }]}>
        {/* Header */}
        <View style={onboardingStyles.header}>
          <Text style={onboardingStyles.headerTitle}>Clarity</Text>
        </View>

        {/* Illustration Area */}
        <View style={onboardingStyles.illustrationContainer}>
          <View style={onboardingStyles.blob1} />
          <View style={onboardingStyles.blob2} />
          <View style={onboardingStyles.blob3} />
          <Image
            source={require('@/assets/images/icon.png')}
            style={onboardingStyles.logoOverlay}
            resizeMode="contain"
          />
        </View>

        {/* Content */}
        <View style={onboardingStyles.content}>
          <Text style={onboardingStyles.heading}>Ready to begin?</Text>
          <Text style={onboardingStyles.subtitle}>A few minutes a day can make a difference.</Text>
          
          <TouchableOpacity style={onboardingStyles.primaryButton} onPress={onStartJourney}>
            <LinearGradient
              colors={['#9575CD', '#7E57C2']}
              style={onboardingStyles.primaryButtonGradient}
            >
              <Text style={onboardingStyles.primaryButtonText}>Start Your Journey</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </SwipeableTabScreen>
  );
}

// Tutorial Screen - "Welcome to Clarity"
function TutorialScreen({ onGetStarted, onSkip }: { onGetStarted: () => void; onSkip: () => void }) {
  const navigation = useNavigation();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <SwipeableTabScreen currentTab="index">
      <Animated.View style={[onboardingStyles.container, { opacity: fadeAnim }]}>
        {/* Progress Dots */}
        <View style={onboardingStyles.progressDots}>
          <View style={[onboardingStyles.dot, onboardingStyles.dotActive]} />
          <View style={onboardingStyles.dot} />
          <View style={onboardingStyles.dot} />
        </View>

        {/* Content */}
        <View style={onboardingStyles.tutorialContent}>
          <Text style={onboardingStyles.tutorialTitle}>Welcome to Clarity</Text>
          <Text style={onboardingStyles.tutorialSubtitle}>
            Here's a simple guide to get you started on your journey.
          </Text>

          {/* Steps */}
          <View style={onboardingStyles.stepsContainer}>
            {/* Step 1 */}
            <View style={onboardingStyles.stepCard}>
              <View style={onboardingStyles.stepIcon}>
                <Smile size={24} color={colors.primary.pastelPurple} />
              </View>
              <View style={onboardingStyles.stepText}>
                <Text style={onboardingStyles.stepTitle}>1. Log Your Daily Mood</Text>
                <Text style={onboardingStyles.stepDescription}>
                  Checking in daily helps you identify patterns in your emotions.
                </Text>
              </View>
            </View>

            {/* Step 2 */}
            <View style={onboardingStyles.stepCard}>
              <View style={onboardingStyles.stepIcon}>
                <Gamepad2 size={24} color={colors.primary.pastelPurple} />
              </View>
              <View style={onboardingStyles.stepText}>
                <Text style={onboardingStyles.stepTitle}>2. Try a Therapy Game</Text>
                <Text style={onboardingStyles.stepDescription}>
                  Our guided exercises help you reframe negative thoughts.
                </Text>
              </View>
            </View>

            {/* Step 3 */}
            <View style={onboardingStyles.stepCard}>
              <View style={onboardingStyles.stepIcon}>
                <TrendingUp size={24} color="#9575CD" />
              </View>
              <View style={onboardingStyles.stepText}>
                <Text style={onboardingStyles.stepTitle}>3. Track Your Progress</Text>
                <Text style={onboardingStyles.stepDescription}>
                  Visualize your journey and celebrate your personal growth over time.
                </Text>
              </View>
            </View>
          </View>

          {/* Buttons */}
          <TouchableOpacity style={onboardingStyles.getStartedButton} onPress={onGetStarted}>
            <LinearGradient
              colors={['#5A8DEE', '#4DB6AC']}
              style={onboardingStyles.getStartedButtonGradient}
            >
              <Text style={onboardingStyles.getStartedButtonText}>Get Started</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={onSkip}>
            <Text style={onboardingStyles.skipText}>Skip for now</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </SwipeableTabScreen>
  );
}

// Choice Screen - "What would you like to do first?"
function ChoiceScreen({ onChooseMood, onChooseGame }: { onChooseMood: () => void; onChooseGame: () => void }) {
  const navigation = useNavigation();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <SwipeableTabScreen currentTab="index">
      <Animated.View style={[onboardingStyles.container, onboardingStyles.choiceContainer, { opacity: fadeAnim }]}>
        <View style={onboardingStyles.choiceContentWrapper}>
          <Text style={onboardingStyles.choiceTitle}>What would you like to do first?</Text>

          {/* Mood Card */}
          <TouchableOpacity style={onboardingStyles.choiceCard} onPress={onChooseMood}>
            <View style={[onboardingStyles.choiceIcon, onboardingStyles.choiceIconPurple]}>
              <Heart size={28} color={colors.text.inverse} />
            </View>
            <View style={onboardingStyles.choiceContent}>
              <Text style={onboardingStyles.choiceCardTitle}>Log My Mood</Text>
              <Text style={onboardingStyles.choiceCardDescription}>Check in with your feelings.</Text>
            </View>
          </TouchableOpacity>

          {/* Game Card */}
          <TouchableOpacity style={onboardingStyles.choiceCard} onPress={onChooseGame}>
            <View style={[onboardingStyles.choiceIcon, onboardingStyles.choiceIconTeal]}>
              <Gamepad2 size={28} color={colors.text.inverse} />
            </View>
            <View style={onboardingStyles.choiceContent}>
              <Text style={onboardingStyles.choiceCardTitle}>Try a Game</Text>
              <Text style={onboardingStyles.choiceCardDescription}>Learn a new skill with a fun exercise.</Text>
            </View>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </SwipeableTabScreen>
  );
}

// Mood emoji mapping to match mood-check.tsx
const MOOD_EMOJIS = {
  1: require('@/assets/images/angry.png'),
  2: require('@/assets/images/sad.png'),
  3: require('@/assets/images/neutral.png'),
  4: require('@/assets/images/smiley.png'),
  5: require('@/assets/images/happy.png'),
};

const MOOD_LABELS = {
  1: 'Very Low',
  2: 'Low', 
  3: 'Neutral',
  4: 'Good',
  5: 'Great',
};

const MOOD_COLORS = {
  1: '#FF6B6B', // Red
  2: '#FF8E53', // Orange
  3: '#FFD93D', // Yellow
  4: '#6BCF7F', // Light Green
  5: '#4ECDC4', // Dark Green
};

export default function HomeScreen() {
  const { user: authUser } = useAuth();
  const userId = authUser?.id;
  const navigation = useNavigation();
  const isFocused = useIsFocused();

  // Onboarding state
  const [onboardingScreen, setOnboardingScreen] = useState<OnboardingScreen | null>(null);
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);
  
  // Animation values
  const logoSpinAnim = useRef(new Animated.Value(0)).current;
  const gradientAnim = useRef(new Animated.Value(0)).current;
  const contentFadeAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  
  // Refresh state
  const [refreshing, setRefreshing] = useState(false);
  
  // Always call the hook, but pass undefined if no userId
  const {
    user,
    moodHistory,
    weeklyStats,
    aiRecommendations,
    gameSessions,
    loading,
    error,
    refreshData
  } = useUserDataOptimized(userId || undefined);

  // User and Mood
  const isNewUser = () => {
    const hasCompletedGames = gameSessions?.some(s => s.completed) || false;
    const hasMoodHistory = (moodHistory && moodHistory.length > 0) || false;
    return !hasCompletedGames && !hasMoodHistory;
  };
  
  const userIsNew = isNewUser();
  const hasLoggedMood = (moodHistory && moodHistory.length > 0) || false;

  // Start continuous logo spin animation (must be before early returns)
  useEffect(() => {
    const spinLogo = () => {
      Animated.timing(logoSpinAnim, {
        toValue: (logoSpinAnim as any)._value + 360,
        duration: 3000,
        useNativeDriver: true,
      }).start(() => {
        spinLogo(); // Continue spinning
      });
    };

    // Start continuous logo spinning
    spinLogo();
  }, [logoSpinAnim]);

  // Start animated gradient (must be before early returns)
  useEffect(() => {
    const animateGradient = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(gradientAnim, {
            toValue: 1,
            duration: 8000,
            useNativeDriver: false,
          }),
          Animated.timing(gradientAnim, {
            toValue: 0,
            duration: 8000,
            useNativeDriver: false,
          }),
        ])
      ).start();
    };

    animateGradient();
  }, [gradientAnim]);

  // Fade in content when loading is done (must be before early returns)
  useEffect(() => {
    if (!loading && !checkingOnboarding && onboardingScreen !== null) {
      Animated.timing(contentFadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
    }
  }, [loading, checkingOnboarding, onboardingScreen, contentFadeAnim]);

  // Fade in content when tab comes into focus (on tab switch)
  useEffect(() => {
    if (isFocused && !loading && !checkingOnboarding && onboardingScreen === 'home') {
      // Reset to 0 and fade in when tab becomes focused
      contentFadeAnim.setValue(0);
      // Use requestAnimationFrame to ensure the reset is applied before animation starts
      requestAnimationFrame(() => {
        Animated.timing(contentFadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }).start();
      });
    }
  }, [isFocused, loading, checkingOnboarding, onboardingScreen, contentFadeAnim]);

  // Shake animation for "Start here" popup
  useEffect(() => {
    if (hasLoggedMood && userIsNew) {
      const shake = () => {
        Animated.sequence([
          Animated.timing(shakeAnim, {
            toValue: 10,
            duration: 50,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: -10,
            duration: 50,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: 10,
            duration: 50,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: 0,
            duration: 50,
            useNativeDriver: true,
          }),
        ]).start(() => {
          // Repeat after 2 seconds
          setTimeout(shake, 2000);
        });
      };
      shake();
    }
  }, [hasLoggedMood, userIsNew, shakeAnim]);

  // Check onboarding status
  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        const hasSeenOnboarding = await AsyncStorage.getItem('homeOnboardingCompleted');
        const isNewUser = () => {
          const hasCompletedGames = gameSessions?.some(s => s.completed) || false;
          const hasMoodHistory = (moodHistory && moodHistory.length > 0) || false;
          return !hasCompletedGames && !hasMoodHistory;
        };
        
        console.log('Home screen - Checking onboarding status:', {
          hasSeenOnboarding,
          hasCompletedGames: gameSessions?.some(s => s.completed) || false,
          hasMoodHistory: (moodHistory && moodHistory.length > 0) || false,
          isNewUser: isNewUser()
        });
        
        if (!hasSeenOnboarding && isNewUser()) {
          console.log('Home screen - Showing initial welcome screen');
          setOnboardingScreen('initial');
        } else {
          console.log('Home screen - Showing regular home content');
          setOnboardingScreen('home');
        }
      } catch (error) {
        console.error('Error checking onboarding status:', error);
        setOnboardingScreen('home');
      } finally {
        setCheckingOnboarding(false);
      }
    };
    
    if (!loading && userId) {
      checkOnboardingStatus();
    } else if (!loading && !userId) {
      // If no userId, still set to home to avoid stuck loading
      setCheckingOnboarding(false);
      setOnboardingScreen('home');
    }
  }, [loading, userId, gameSessions, moodHistory]);

  // Handle pull-to-refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refreshData();
    } finally {
      setRefreshing(false);
    }
  }, [refreshData]);

  // Onboarding handlers
  const handleStartJourney = async () => {
    // Mark that user has seen the initial welcome screen
    await AsyncStorage.setItem('homeOnboardingCompleted', 'true');
    // Navigate to onboarding assessment
    router.push('/onboarding');
  };

  const handleGetStarted = () => {
    setOnboardingScreen('choice');
  };

  const handleSkipTutorial = async () => {
    await AsyncStorage.setItem('homeOnboardingCompleted', 'true');
    setOnboardingScreen('choice');
  };

  const handleChooseMood = async () => {
    await AsyncStorage.setItem('homeOnboardingCompleted', 'true');
    navigation.navigate('mood-check' as never);
  };

  const handleChooseGame = async () => {
    await AsyncStorage.setItem('homeOnboardingCompleted', 'true');
    navigation.navigate('games' as never);
  };

  
  // Early returns after all hooks
  /*if (!userId) {
    return (
      <View style={commonStyles.errorContainer}>
        <Text style={commonStyles.errorText}>Please log in to access your mental health data.</Text>
      </View>
    );
  } */

  if (loading || checkingOnboarding || onboardingScreen === null) {
    return <LoadingState message="Loading your mental health data" />;
  }

  if (error) {
    return (
      <View style={commonStyles.errorContainer}>
        <Text style={commonStyles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  // Render onboarding screens
  if (onboardingScreen === 'initial') {
    return <InitialOnboardingScreen onStartJourney={handleStartJourney} />;
  }

  if (onboardingScreen === 'tutorial') {
    return <TutorialScreen onGetStarted={handleGetStarted} onSkip={handleSkipTutorial} />;
  }

  if (onboardingScreen === 'choice') {
    return <ChoiceScreen onChooseMood={handleChooseMood} onChooseGame={handleChooseGame} />;
  }

  const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dayofweek = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  
  // Normalize various date formats (Date | string | number | Firestore Timestamp)
  const toJSDate = (value: any): Date => {
    if (!value) return new Date(NaN);
    if (value instanceof Date) return value;
    if (typeof value === 'string' || typeof value === 'number') return new Date(value);
    if (typeof value === 'object') {
      if (typeof value.toDate === 'function') return value.toDate();
      if (typeof value.seconds === 'number') return new Date(value.seconds * 1000);
      if (value._seconds) return new Date(value._seconds * 1000);
    }
    return new Date(NaN);
  };
  
  // Get the latest mood entry - use moodHistory from hook instead of user.progress.moodHistory
  const getLatestMood = (): { mood: number; label: string; emoji: any; color: string } | null => {
    // First try moodHistory from the hook (most up-to-date)
    let moodData = moodHistory;
    
    // Fallback to user.progress.moodHistory if moodHistory is empty
    if (!moodData || moodData.length === 0) {
      moodData = user?.progress?.moodHistory || [];
    }
    
    if (moodData.length === 0) {
      return null;
    }
    
    // Sort by date and get the most recent entry
    const sortedMoods = [...moodData].sort((a, b) => {
      const bd = toJSDate(b.date);
      const ad = toJSDate(a.date);
      return bd.getTime() - ad.getTime();
    });
    
    const latestMood = sortedMoods[0];
    return {
      mood: latestMood.mood,
      label: MOOD_LABELS[latestMood.mood as keyof typeof MOOD_LABELS],
      emoji: MOOD_EMOJIS[latestMood.mood as keyof typeof MOOD_EMOJIS],
      color: MOOD_COLORS[latestMood.mood as keyof typeof MOOD_COLORS],
    };
  };
  
  const latestMood = getLatestMood();

  // Check if user is new (no games completed, no mood history)
  /*const isNewUser = () => {
    const hasCompletedGames = gameSessions?.some(s => s.completed) || false;
    const hasMoodHistory = (moodHistory && moodHistory.length > 0) || false;
    return !hasCompletedGames && !hasMoodHistory;
  };

  const userIsNew = isNewUser();
  const hasLoggedMood = (moodHistory && moodHistory.length > 0) || false;
 */
  // Map game icon keys to lucide icons to match Games screen
  const gameIconMap: Record<string, any> = {
    shuffle: Shuffle,
    target: Target,
    compass: Compass,
    lightbulb: Lightbulb,
    heart: Heart,
    brain2: Brain2,
  };

  // Generate AI recommendation based on user data
  const getAIRecommendation = () => {
    const totalGames = gameSessions?.filter(s => s.completed).length || 0;
    const avgMood = moodHistory && moodHistory.length > 0 ? 
      moodHistory.reduce((sum, m) => sum + m.mood, 0) / moodHistory.length : 0;
    
    // Determine recommendation based on user patterns
    if (totalGames === 0) {
      return {
        title: "Start Your CBT Journey",
        description: "Begin with Thought Sorter to learn how to identify helpful vs unhelpful thoughts.",
        gameId: 1
      };
    } else if (avgMood < 3 && totalGames < 5) {
      return {
        title: "Try Emotion Bubbles",
        description: "Based on your mood patterns, practicing emotion recognition can help improve your wellbeing.",
        gameId: 5
      };
    } else if (gameSessions?.filter(s => s.gameId === 4).length < 2) {
      return {
        title: "Practice Reframing",
        description: "Reframe Master can help you transform negative thoughts into balanced perspectives.",
        gameId: 4
      };
    } else if (gameSessions?.filter(s => s.gameId === 6).length < 2) {
      return {
        title: "Mindfulness Practice",
        description: "Try Mindful Garden to develop present-moment awareness and reduce stress.",
        gameId: 6
      };
    } else if (avgMood >= 4) {
      return {
        title: "Maintain Your Progress",
        description: "You're doing great! Continue with regular practice to maintain your positive momentum.",
        gameId: 2
      };
    } else {
      return {
        title: "Build Consistency",
        description: "Regular practice is key. Try to complete at least one CBT exercise daily.",
        gameId: 3
      };
    }
  };

  // Generate recent activity based on user data
  const getRecentActivity = () => {
    const activities = [];
    
    // Get recent game sessions (last 3)
    const recentSessions = gameSessions
      ?.filter(s => s.completed)
      .sort((a, b) => {
        const bd = toJSDate(b.completedAt || b.createdAt);
        const ad = toJSDate(a.completedAt || a.createdAt);
        return bd.getTime() - ad.getTime();
      })
      .slice(0, 2) || [];
    
    // Add game activities
    recentSessions.forEach(session => {
      const gameNames = {
        1: 'Thought Sorter',
        2: 'Reality Detective',
        3: 'Maze Navigator',
        4: 'Reframe Master',
        5: 'Emotion Bubbles',
        6: 'Mindful Garden'
      };
      
      const gameName = gameNames[session.gameId as keyof typeof gameNames] || 'CBT Game';
      const timeAgo = getTimeAgo(toJSDate(session.completedAt || session.createdAt));
      
      activities.push({
        icon: <CheckCircle size={20} color="#10b981" />,
        title: `Completed ${gameName}`,
        time: timeAgo
      });
    });
    
    // Add latest mood entry
    if (latestMood && moodHistory && moodHistory.length > 0) {
      const latestMoodEntry = moodHistory[0];
      const timeAgo = getTimeAgo(toJSDate(latestMoodEntry.date));
      
      activities.push({
        icon: <Heart size={20} color="#ef4444" />,
        title: `Mood logged: ${latestMood.label}`,
        time: timeAgo
      });
    }
    
    // If no activities, show placeholder
    if (activities.length === 0) {
      activities.push({
        icon: <Sparkles size={20} color="#6366f1" />,
        title: "Start your mental health journey",
        time: "Complete your first activity"
      });
    }
    
    return activities.slice(0, 3); // Show max 3 activities
  };

  // Helper function to format time ago
  const getTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    return date.toLocaleDateString();
  };


  // Quick action handlers
  const handleMoodCheck = () => {
    navigation.navigate('mood-check' as never);
  };

  const handleMindfulness = () => {
    navigation.navigate('games' as never);
  };

  const handleDailyGoal = () => {
    navigation.navigate('progress' as never);
  };

  const handleProgress = () => {
    navigation.navigate('progress' as never);
  };

  const handleCheckIn = () => {
    navigation.navigate('mood-check' as never);
  };

  const handleStartGame = (gameId: number) => {
    router.push(`/games/${gameId}` as any);
  };

  const handleGoToGames = () => {
    navigation.navigate('games' as never);
  };
  
  return (
    <SwipeableTabScreen currentTab="index">
    <Animated.View style={[styles.container, { opacity: contentFadeAnim }]}>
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
        {/* Top Gradient - Now part of scrollable content */}
        <LinearGradient
          colors={['#E0F2FE', '#D1FAE5']}
          style={styles.topGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          {/* Welcome Section */}
          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeText}>
              Hi, {user?.name || ''}
            </Text>
          </View>
        </LinearGradient>

        {/* Getting Started Section - Show for new users who haven't logged mood yet */}
        {userIsNew && !hasLoggedMood && (
          <View style={styles.gettingStartedSection}>
            <View style={styles.gettingStartedCard}>
              <View style={styles.gettingStartedHeader}>
                <View style={styles.gettingStartedIconContainer}>
                  <Sparkles size={28} color="#8b5cf6" />
                </View>
                <Text style={styles.gettingStartedTitle}>Welcome to Clarity!</Text>
              </View>
              <Text style={styles.gettingStartedDescription}>
                Your journey to better mental health starts here. Clarity helps you practice Cognitive Behavioral Therapy (CBT) through fun, interactive games.
              </Text>
              
              <View style={styles.stepList}>
                <View style={styles.stepItem}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>1</Text>
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={styles.stepTitle}>Check your mood</Text>
                    <Text style={styles.stepDescription}>Track how you're feeling daily</Text>
                  </View>
                </View>
                
                <View style={styles.stepItem}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>2</Text>
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={styles.stepTitle}>Try a therapy game</Text>
                    <Text style={styles.stepDescription}>Learn CBT techniques through interactive exercises</Text>
                  </View>
                </View>
                
                <View style={styles.stepItem}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>3</Text>
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={styles.stepTitle}>Track your progress</Text>
                    <Text style={styles.stepDescription}>See your mental health improve over time</Text>
                  </View>
                </View>
              </View>

              <TouchableOpacity 
                style={styles.getStartedButton} 
                onPress={() => navigation.navigate('mood-check' as never)}
              >
                <LinearGradient
                  colors={['#8b5cf6', '#6366f1']}
                  style={styles.getStartedButtonGradient}
                >
                  <Text style={styles.getStartedButtonText}>Log Mood</Text>
                  <ArrowRight size={20} color="#ffffff" style={{ marginLeft: 8 }} />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Recommended For You Card */}
        <View style={styles.recommendedSection}>
          <Text style={styles.recommendedTitle}>Recommended For You</Text>
          {hasLoggedMood && userIsNew && (
            <Animated.View
              style={[
                styles.startHerePopup,
                {
                  transform: [{ translateX: shakeAnim }],
                },
              ]}
            >
              <View style={styles.startHereContent}>
                <HandPointer size={20} color="#FFFFFF" />
                <Text style={styles.startHereText}>Start here</Text>
              </View>
            </Animated.View>
          )}
          <TouchableOpacity 
            style={styles.recommendedCard}
            onPress={() => {
              const rec = getAIRecommendation();
              handleStartGame(rec.gameId);
            }}
            activeOpacity={0.8}
          >
            <View style={styles.recommendedContent}>
              <View style={styles.recommendedText}>
                <Text style={styles.recommendedDescription}>
                  {getAIRecommendation().description}
                </Text>
                <TouchableOpacity style={styles.tryNowButton}>
                  <Text style={styles.tryNowText}>Try Now</Text>
                </TouchableOpacity>
              </View>
              {(() => {
                const rec = getAIRecommendation();
                const game = GAMES.find(g => g.id === rec.gameId);
                const IconComp = game ? gameIconMap[game.icon] : Brain2;
                return (
                  <View style={styles.recommendedIconContainer}>
                    <View style={styles.recommendedIconCircle}>
                      <IconComp size={32} color="#FFFFFF" />
                    </View>
                  </View>
                );
              })()}
            </View>
          </TouchableOpacity>
        </View>

        {/* Quick Actions - 4 Cards Horizontal */}
        <View style={styles.quickActionsRow}>
          <TouchableOpacity 
            style={styles.quickActionSquare} 
            onPress={handleMoodCheck}
            activeOpacity={0.7}
          >
            <View style={styles.quickActionSquareIcon}>
              <Smile size={28} color="#9575CD" />
            </View>
            <Text style={styles.quickActionSquareText}>Mood</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickActionSquare} 
            onPress={handleMindfulness}
            activeOpacity={0.7}
          >
            <View style={styles.quickActionSquareIcon}>
              <Gamepad2 size={28} color="#9575CD" />
            </View>
            <Text style={styles.quickActionSquareText}>Games</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickActionSquare} 
            onPress={handleProgress}
            activeOpacity={0.7}
          >
            <View style={styles.quickActionSquareIcon}>
              <TrendingUp size={28} color="#9575CD" />
            </View>
            <Text style={styles.quickActionSquareText}>Progress</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickActionSquare} 
            onPress={() => navigation.navigate('profile' as never)}
            activeOpacity={0.7}
          >
            <View style={styles.quickActionSquareIcon}>
              <User size={28} color="#9575CD" />
            </View>
            <Text style={styles.quickActionSquareText}>Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Activity */}
        <View style={styles.recentActivitySection}>
          <Text style={styles.recentActivityTitle}>Recent Activity</Text>
          <View style={styles.recentActivityList}>
            {getRecentActivity().map((activity, index) => (
              <View key={index} style={styles.recentActivityCard}>
                <View style={styles.recentActivityIcon}>
                  {activity.icon}
                </View>
                <View style={styles.recentActivityText}>
                  <Text style={styles.recentActivityCardTitle}>{activity.title}</Text>
                  <Text style={styles.recentActivityCardTime}>{activity.time}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Help Section for New Users */}
        {userIsNew && (
          <View style={styles.helpSection}>
            <View style={styles.helpCard}>
              <View style={styles.helpHeader}>
                <HelpCircle size={24} color="#6366f1" />
                <Text style={styles.helpTitle}>Need Help?</Text>
              </View>
              <Text style={styles.helpDescription}>
                Explore all 6 therapy games, track your mood daily, and view your progress over time. Each game teaches different CBT techniques to help improve your mental health.
              </Text>
              <TouchableOpacity 
                style={styles.helpButton}
                onPress={handleGoToGames}
              >
                <Text style={styles.helpButtonText}>Browse All Games</Text>
                <ChevronRight size={18} color="#6366f1" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </Animated.View>
    </SwipeableTabScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F8F6',
  },
  topGradient: {
    width: '100%',
    minHeight: 180,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    paddingBottom: spacing.lg,
    marginBottom: spacing.md,
  },
  scrollContainer: {
    flex: 1,
  },
  welcomeSection: {
    paddingTop: 120,
    paddingHorizontal: isSmallScreen ? 16 : 24,
    paddingBottom: 32,
  },
  welcomeText: {
    ...createTextStyle('h2'),
    color: colors.text.primary,
  },
  // Quick Actions Row - 4 squares
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 32,
  },
  quickActionSquare: {
    width: (width - (isSmallScreen ? 32 : 48) - (3 * (isSmallScreen ? 8 : 12))) / 4, // Account for padding (32/48) and 3 gaps between 4 buttons
    aspectRatio: 1, // Make it square/circular
    backgroundColor: '#F5F3FF',
    borderRadius: 100,
    borderWidth: 2,
    borderColor: '#E9D5FF',
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#9575CD',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  quickActionSquareIcon: {
    marginBottom: 6,
  },
  quickActionSquareText: {
    ...createTextStyle('caption'),
    fontSize: 11,
    fontWeight: '600',
    color: colors.text.primary,
    textAlign: 'center',
  },
  // Recommended Section
  recommendedSection: {
    paddingHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 32,
    position: 'relative',
  },
  recommendedTitle: {
    ...createTextStyle('h4'),
    color: colors.text.primary,
    marginBottom: 16,
  },
  startHerePopup: {
    position: 'absolute',
    top: -10,
    right: 20,
    zIndex: 10,
    backgroundColor: '#8b5cf6',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  startHereContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  startHereText: {
    ...createTextStyle('caption'),
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  recommendedCard: {
    backgroundColor: '#F3E8FF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  recommendedContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recommendedText: {
    flex: 1,
    marginRight: 16,
  },
  recommendedDescription: {
    ...createTextStyle('bodySmall'),
    fontSize: 15,
    color: colors.text.secondary,
    marginBottom: 12,
  },
  tryNowButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#E9D5FF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  tryNowText: {
    ...createTextStyle('label'),
    color: '#9575CD',
  },
  recommendedIconContainer: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recommendedIconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#9575CD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Recent Activity
  recentActivitySection: {
    paddingHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 32,
  },
  recentActivityTitle: {
    ...createTextStyle('h4'),
    color: colors.text.primary,
    marginBottom: 16,
  },
  recentActivityList: {
    gap: 12,
  },
  recentActivityCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 80,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  recentActivityIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3E8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  recentActivityText: {
    flex: 1,
  },
  recentActivityCardTitle: {
    ...createTextStyle('body'),
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  recentActivityCardTime: {
    ...createTextStyle('caption'),
    color: colors.text.tertiary,
  },
  // Getting Started Section Styles (for new users)
  gettingStartedSection: {
    paddingHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 32,
  },
  gettingStartedCard: {
    backgroundColor: '#fff7ed',
    borderRadius: 36,
    padding: isSmallScreen ? 20 : 24,
    borderWidth: 2,
    borderColor: '#f59e0b',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  gettingStartedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  gettingStartedIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fef3c7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  gettingStartedTitle: {
    ...createTextStyle('h2'),
    flex: 1,
    color: '#1f2937',
  },
  gettingStartedDescription: {
    ...createTextStyle('body'),
    color: '#4b5563',
    lineHeight: 22,
    marginBottom: 24,
  },
  stepList: {
    marginBottom: 24,
  },
  stepItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#8b5cf6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  stepContent: {
    flex: 1,
    paddingTop: 4,
  },
  stepTitle: {
    ...createTextStyle('h4'),
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  stepDescription: {
    ...createTextStyle('bodySmall'),
    color: '#6b7280',
    fontSize: 13,
  },
  getStartedButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  getStartedButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  getStartedButtonText: {
    ...createTextStyle('button'),
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  // Help Section Styles
  helpSection: {
    paddingHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 32,
  },
  helpCard: {
    backgroundColor: '#eff6ff',
    borderRadius: 36,
    padding: isSmallScreen ? 20 : 24,
    borderWidth: 1,
    borderColor: '#93c5fd',
  },
  helpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  helpTitle: {
    ...createTextStyle('h4'),
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginLeft: 10,
  },
  helpDescription: {
    ...createTextStyle('body'),
    color: '#4b5563',
    lineHeight: 20,
    marginBottom: 16,
  },
  helpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  helpButtonText: {
    ...createTextStyle('bodySmall'),
    color: '#6366f1',
    fontWeight: '600',
    marginRight: 4,
  },
  feelingGoodCard: {
    backgroundColor: '#ede9fe', // pastel lavender
    marginHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 32,
    borderRadius: 36,
    padding: isSmallScreen ? 16 : 24,
    borderWidth: 1,
    borderColor: '#a78bfa',
  },
  feelingGoodContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  feelingGoodText: {
    flex: 1,
  },
  feelingGoodTitle: {
    ...createTextStyle('h3'),
    marginBottom: 8,
  },
  feelingGoodSubtext: {
    ...createTextStyle('body'),
    lineHeight: 20,
  },
  feelingGoodIcon: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  smileyEmoji: {
    fontSize: 28,
  },
  recommendationSection: {
    paddingHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 32,
  },
  sectionTitle: {
    ...createTextStyle('h3'),
    marginBottom: 16,
  },
  recommendationCard: {
    backgroundColor: '#fae8ff', // pastel pink-purple
    borderRadius: 36,
    padding: isSmallScreen ? 16 : 24,
    borderWidth: 1,
    borderColor: '#f472b6',
  },
  recommendationContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recommendationText: {
    flex: 1,
    marginRight: 16,
  },
  recommendationTitle: {
    ...createTextStyle('h4'),
    ...createTextStyle('bodySmall'),
    marginBottom: 8,
  },
  recommendationSubtext: {
    ...createTextStyle('body'),
    lineHeight: 20,
  },
  recommendationImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  meditationIcon: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 28,
  },
  quickActionsSection: {
    paddingHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 32,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: isSmallScreen ? 12 : 16,
  },
  quickActionCard: {
    backgroundColor: '#e9d5ff', // pastel purple
    width: isSmallScreen ? (width - 44) / 2 : (width - 64) / 2,
    borderRadius: 36,
    padding: isSmallScreen ? 16 : 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#a78bfa', // solid purple border
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ddd6fe', // lighter solid purple chip
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  quickActionTitle: {
    ...createTextStyle('h4'),
    ...createTextStyle('bodySmall'),
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    textAlign: 'center',
  },
  activityCard: {
    backgroundColor: '#fbcfe8', // pastel pink
    borderRadius: 36,
    padding: isSmallScreen ? 16 : 20,
    borderWidth: 1,
    borderColor: '#f472b6', // solid pink border
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ffe4e6', // solid light pink chip
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityText: {
    flex: 1,
  },
  activityTitle: {
    ...createTextStyle('h4'),
    ...createTextStyle('bodySmall'),
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  activityTime: {
    ...createTextStyle('body'),
    fontSize: 12,
    color: '#9ca3af',
  },
  bottomSpacing: {
    height: 100,
  },
});

// Onboarding Screen Styles
const onboardingStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F3FF', // Lightest shade of lavender
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  headerTitle: {
    ...createTextStyle('h2'),
    letterSpacing: 1,
  },
  illustrationContainer: {
    height: 200,
    width: '100%',
    position: 'relative',
    marginBottom: spacing.xl * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoOverlay: {
    position: 'absolute',
    width: 120,
    height: 120,
    opacity: 0.7,
    zIndex: 10,
  },
  blob1: {
    position: 'absolute',
    width: 170,
    height: 180,
    borderRadius: 85,
    borderTopLeftRadius: 60,
    borderTopRightRadius: 75,
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 80,
    backgroundColor: '#7FD3C1', // Muted teal/blue-green
    opacity: 0.6,
    left: width * 0.15,
    top: 15,
    transform: [{ rotate: '5deg' }, { scaleX: 1.05 }, { scaleY: 1.1 }],
  },
  blob2: {
    position: 'absolute',
    width: 140,
    height: 135,
    borderRadius: 70,
    borderTopLeftRadius: 50,
    borderTopRightRadius: 85,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 70,
    backgroundColor: '#C5B5E8', // Muted lavender/purple
    opacity: 0.7,
    right: width * 0.2,
    top: 10,
    transform: [{ rotate: '-10deg' }, { scaleX: 1.1 }, { scaleY: 0.95 }],
  },
  blob3: {
    position: 'absolute',
    width: 135,
    height: 125,
    borderRadius: 67,
    borderTopLeftRadius: 85,
    borderTopRightRadius: 30,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 90,
    backgroundColor: '#FFD7C9', // Light peachish color
    opacity: 0.4,
    right: width * 0.18,
    bottom: -10,
    transform: [{ rotate: '-12deg' }, { scaleX: 1.15 }, { scaleY: 1.2 }],
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  heading: {
    ...createTextStyle('h1'),
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    ...createTextStyle('body'),
    color: colors.text.secondary,
    marginBottom: 40,
    textAlign: 'center',
  },
  primaryButton: {
    width: '100%',
    borderRadius: borderRadius.full,
    overflow: 'hidden',
    marginBottom: 16,
  },
  primaryButtonGradient: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    ...createTextStyle('button'),
    color: colors.text.inverse,
  },
  secondaryLink: {
    paddingVertical: spacing.sm,
  },
  secondaryLinkText: {
    ...createTextStyle('body'),
    color: colors.text.secondary,
    fontWeight: '500',
  },
  // Tutorial Screen Styles
  progressDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border.medium,
    marginHorizontal: spacing.xs,
  },
  dotActive: {
    backgroundColor: colors.primary.pastelPurple,
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  tutorialContent: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  tutorialTitle: {
    ...createTextStyle('h1'),
    marginBottom: 8,
    textAlign: 'center',
  },
  tutorialSubtitle: {
    ...createTextStyle('body'),
    color: colors.text.secondary,
    marginBottom: 40,
    textAlign: 'center',
  },
  stepsContainer: {
    marginBottom: spacing.xl * 2,
  },
  stepCard: {
    flexDirection: 'row',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'flex-start',
    ...shadows.sm,
  },
  stepIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral.offWhite,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  stepEmoji: {
    fontSize: 28,
  },
  stepText: {
    flex: 1,
  },
  stepTitle: {
    ...createTextStyle('h4'),
    marginBottom: spacing.xs,
  },
  stepDescription: {
    ...createTextStyle('bodySmall'),
    color: colors.text.secondary,
  },
  getStartedButton: {
    width: '100%',
    borderRadius: borderRadius.full,
    overflow: 'hidden',
    marginBottom: spacing.md,
    ...shadows.md,
  },
  getStartedButtonGradient: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  getStartedButtonText: {
    ...createTextStyle('button'),
    color: colors.text.inverse,
  },
  skipText: {
    ...createTextStyle('body'),
    color: colors.text.secondary,
    fontWeight: '500',
    textAlign: 'center',
    paddingVertical: spacing.sm,
  },
  // Choice Screen Styles
  choiceContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  choiceContentWrapper: {
    width: '100%',
    maxWidth: 400,
  },
  choiceTitle: {
    ...createTextStyle('h2'),
    textAlign: 'center',
    marginBottom: spacing.xl * 2,
  },
  choiceCard: {
    flexDirection: 'row',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'center',
    ...shadows.sm,
  },
  choiceIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  choiceIconPurple: {
    backgroundColor: colors.primary.pastelPurple,
  },
  choiceIconTeal: {
    backgroundColor: colors.secondary.softTeal,
  },
  choiceContent: {
    flex: 1,
  },
  choiceCardTitle: {
    ...createTextStyle('h4'),
    marginBottom: spacing.xs,
  },
  choiceCardDescription: {
    ...createTextStyle('bodySmall'),
    color: colors.text.secondary,
  },
});