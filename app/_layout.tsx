import { useEffect, useState, useRef } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Animated } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useFonts, Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold } from '@expo-google-fonts/nunito';
import { SourceSans3_400Regular, SourceSans3_600SemiBold, SourceSans3_700Bold } from '@expo-google-fonts/source-sans-3';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { useUserDataOptimized } from '@/hooks/useUserDataOptimized';
import { useDailyMoodCheck } from '@/hooks/useDailyMoodCheck';
import { router, useSegments } from 'expo-router';
import SplashScreen from '@/components/SplashScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NotificationService } from '@/services/notificationService';

function RootLayoutNav() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const [welcomeCompleted, setWelcomeCompleted] = useState<boolean | null>(null);
  const [checkingWelcome, setCheckingWelcome] = useState(true);
  const [termsAccepted, setTermsAccepted] = useState<boolean | null>(null);
  const [checkingTerms, setCheckingTerms] = useState(true);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const [shouldNavigate, setShouldNavigate] = useState(false);
  const isMountedRef = useRef(false);
  
  // Check for daily mood check
  const { shouldShowMoodCheck, isChecking: checkingMood } = useDailyMoodCheck();

  // Load custom fonts
  const [fontsLoaded] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    SourceSans3_400Regular,
    SourceSans3_600SemiBold,
    SourceSans3_700Bold,
  });

  // Check if welcome screen has been completed
  useEffect(() => {
    const checkWelcomeStatus = async () => {
      try {
        const completed = await AsyncStorage.getItem('welcomeCompleted');
        console.log('Welcome completed status:', completed);
        
        // Check actual welcome completion status
        setWelcomeCompleted(completed === 'true');
        
      } catch (error) {
        console.error('Error checking welcome status:', error);
        setWelcomeCompleted(false);
      } finally {
        setCheckingWelcome(false);
      }
    };

    checkWelcomeStatus();
  }, []);

  // Check if terms have been accepted
  useEffect(() => {
    const checkTermsStatus = async () => {
      try {
        const accepted = await AsyncStorage.getItem('@terms_accepted');
        console.log('Terms accepted status:', accepted);
        setTermsAccepted(accepted === 'true');
      } catch (error) {
        console.error('Error checking terms status:', error);
        setTermsAccepted(false);
      } finally {
        setCheckingTerms(false);
      }
    };

    checkTermsStatus();
  }, []);

  // Add a timeout to prevent infinite loading, but only if we're still loading
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    
    if (loading && !user) {
      console.log('Starting loading timeout...');
      timeout = setTimeout(() => {
        console.log('Loading timeout reached, forcing navigation');
        if (welcomeCompleted === false) {
          router.replace('/logo');
        } else {
          router.replace('/login');
        }
      }, 10000);
    }

    return () => {
      if (timeout) {
        console.log('Clearing loading timeout');
        clearTimeout(timeout);
      }
    };
  }, [loading, user, welcomeCompleted]);

  const pendingNavRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    console.log('Auth state changed:', { 
      user: !!user, 
      loading, 
      checkingWelcome,
      welcomeCompleted,
      onboardingCompleted: user?.onboardingCompleted 
    });
    
    // Wait for auth, welcome check, terms check, and mood check to complete
    if (!loading && !checkingWelcome && !checkingTerms && !checkingMood) {
      // Don't navigate if we're currently on the terms, onboarding, or home screen - let them handle their own navigation
      const currentRoute = segments[0] || '';
      if (currentRoute === 'terms' || currentRoute === 'onboarding' || currentRoute === '(tabs)') {
        console.log(`Currently on ${currentRoute} screen, skipping auto-navigation`);
        return;
      }

      // Fade out splash screen before navigating
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setShouldNavigate(true);
        
        // Wait for Stack to mount before navigating
        setTimeout(() => {
          if (!isMountedRef.current) return;
          
          // Check current route again inside setTimeout (it might have changed)
          const currentRouteInside = segments[0] || '';
          if (currentRouteInside === 'terms' || currentRouteInside === 'onboarding' || currentRouteInside === '(tabs)') {
            console.log(`Currently on ${currentRouteInside} screen inside setTimeout, skipping auto-navigation`);
            return;
          }
          
          // If user is logged in, go directly to main app (prioritize auth over welcome)
          if (user) {
          // Ensure daily notification is scheduled if user prefers notifications
          (async () => {
            try {
              const userPrefs = user?.preferences as any;
              if (userPrefs?.notifications !== false) {
                await NotificationService.scheduleDailyMoodReminder({ hour: 20, minute: 0 });
              } else {
                await NotificationService.cancelAll();
              }
            } catch (e) {
              // Non-fatal
              console.warn('Notification scheduling failed:', e);
            }
          })();
          if (pendingNavRef.current) {
            clearTimeout(pendingNavRef.current);
            pendingNavRef.current = null;
          }
          // Check if user has accepted terms
          if (termsAccepted === false) {
            console.log('User found but terms not accepted, navigating to terms');
            router.replace('/terms');
          } else if (user.onboardingCompleted === false) {
            // Check if onboarding was just completed (user data might not be refreshed yet)
            (async () => {
              const onboardingJustCompleted = await AsyncStorage.getItem('@onboarding_just_completed');
              if (onboardingJustCompleted === 'true') {
                console.log('Onboarding just completed, clearing flag and allowing navigation to home');
                await AsyncStorage.removeItem('@onboarding_just_completed');
                // Don't redirect - let the completion screen handle navigation
                return;
              }
              // Check if user has seen the initial welcome screen
              const hasSeenWelcome = await AsyncStorage.getItem('homeOnboardingCompleted');
              if (!hasSeenWelcome) {
                // Show initial welcome screen on home first
                // Don't navigate if already on home - let home screen show the welcome screen
                if (currentRouteInside !== '(tabs)') {
                  console.log('User found but hasn\'t seen welcome screen, navigating to home');
                  router.replace('/(tabs)');
                } else {
                  console.log('Already on home screen, letting it show initial welcome screen');
                  // Don't redirect - let home screen handle showing the welcome screen
                  return;
                }
              } else {
                // User has seen welcome, go to onboarding assessment
                // Don't navigate if already on onboarding or home (user might be navigating from welcome screen)
                if (currentRouteInside !== 'onboarding' && currentRouteInside !== '(tabs)') {
                  console.log('User found but onboarding not completed, navigating to onboarding');
                  router.replace('/onboarding');
                } else {
                  console.log(`Already on ${currentRouteInside}, skipping redirect to onboarding`);
                }
              }
            })();
            return;
          } else if (shouldShowMoodCheck) {
            console.log('User needs daily mood check, navigating to mood check');
            router.replace('/mood-check');
          } else {
            console.log('User found with onboarding completed, navigating to main app');
            router.replace('/(tabs)');
          }
            return;
          }

          // No user logged in, check welcome status
          if (welcomeCompleted === false) {
            // Defer navigation slightly to avoid flashing if auth state resolves immediately
            if (pendingNavRef.current) clearTimeout(pendingNavRef.current);
            pendingNavRef.current = setTimeout(() => {
              if (!user) {
                console.log('Welcome not completed, showing logo screen');
                router.replace('/logo');
              }
            }, 400);
            return;
          }

          // Welcome completed but no user, go to login
          if (pendingNavRef.current) clearTimeout(pendingNavRef.current);
          pendingNavRef.current = setTimeout(() => {
            if (!user) {
              console.log('Welcome completed but no user, navigating to login');
              router.replace('/login');
            }
          }, 400);
        }, 100); // Small delay to ensure Stack is mounted
      });
    }
  }, [user, loading, checkingWelcome, checkingTerms, checkingMood, welcomeCompleted, termsAccepted, shouldShowMoodCheck, shouldNavigate, segments]);

  if (loading || checkingWelcome || checkingTerms || checkingMood || !fontsLoaded) {
    return (
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <SplashScreen />
      </Animated.View>
    );
  }

  return (
    <>
      <Stack 
        screenOptions={{ 
          headerShown: false,
          animation: 'fade',
          animationDuration: 300,
        }}
      >
        <Stack.Screen 
          name="logo" 
          options={{ 
            headerShown: false,
            animation: 'fade',
          }} 
        />
        <Stack.Screen 
          name="welcome" 
          options={{ 
            headerShown: false,
            animation: 'fade',
          }} 
        />
        <Stack.Screen 
          name="login" 
          options={{ 
            headerShown: false,
            animation: 'fade',
          }} 
        />
        <Stack.Screen 
          name="terms" 
          options={{ 
            headerShown: false,
            animation: 'fade',
          }} 
        />
        <Stack.Screen 
          name="onboarding" 
          options={{ 
            headerShown: false,
            animation: 'fade',
          }} 
        />
        <Stack.Screen 
          name="mood-check" 
          options={{ 
            headerShown: false,
            animation: 'fade',
          }} 
        />
        <Stack.Screen 
          name="(tabs)" 
          options={{ 
            headerShown: false,
            animation: 'fade',
          }} 
        />
        <Stack.Screen 
          name="games/[gameId]" 
          options={{ 
            headerShown: false,
            animation: 'fade',
          }} 
        />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </GestureHandlerRootView>
  );
}