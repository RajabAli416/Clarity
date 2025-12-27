import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Platform,
  Image,
  Animated,
} from 'react-native';
import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function LogoScreen() {
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(translateX, {
        toValue: -SCREEN_WIDTH * 2,
        duration: 15000,
        useNativeDriver: true,
      })
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const handleGetStarted = () => {
    router.replace('/welcome');
  };

  return (
    <View style={styles.container}>
      {/* Animated Gradient Background */}
      <View style={styles.gradientBackground}>
        <Animated.View
          style={[
            styles.animatedGradientContainer,
            {
              transform: [{ translateX }],
            },
          ]}
        >
          <LinearGradient
            colors={['#2D2D4A', '#4A4A6A', '#6A6A8A', '#8A8AAA', '#2D2D4A']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.largeGradient}
          />
        </Animated.View>
      </View>

      {/* Main Content */}
      <View style={styles.contentContainer}>
        {/* Logo */}
        <Image
          source={require('@/assets/images/icon.png')}
          style={styles.logoImage}
          resizeMode="contain"
        />

        {/* App Name */}
        <Text style={styles.appTitle}>Clarity</Text>

        {/* Tagline */}
        <Text style={styles.tagline}>
          Your AI-Powered Mental Health Companion
        </Text>

        {/* Get Started Button */}
        <LinearGradient
          colors={['#E6E6FA', '#D8BFD8']} // Lavender gradient
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.getStartedButton}
        >
          <TouchableOpacity
            style={styles.buttonTouchable}
            onPress={handleGetStarted}
            activeOpacity={0.8}
          >
            <Text style={styles.getStartedText}>Get Started</Text>
            <ChevronRight size={18} color="#4A4A6A" />
          </TouchableOpacity>
        </LinearGradient>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradientBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  animatedGradientContainer: {
    width: SCREEN_WIDTH * 3,
    height: '100%',
  },
  largeGradient: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    zIndex: 1,
  },
  logoImage: {
    width: SCREEN_WIDTH * 0.3,
    height: SCREEN_WIDTH * 0.3,
    marginBottom: 30,
  },
  appTitle: {
    fontSize: 36,
    fontWeight: '300',
    color: '#FFFFFF', // White text for dark background
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 2,
  },
  tagline: {
    fontSize: 16,
    color: '#E6E6FA', // Light lavender for contrast
    textAlign: 'center',
    marginBottom: 60,
    lineHeight: 24,
    fontWeight: '300',
  },
  getStartedButton: {
    borderRadius: 25,
    shadowColor: '#E6E6FA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 25,
  },
  getStartedText: {
    color: '#4A4A6A', // Dark lavender to match background
    fontSize: 16,
    fontWeight: '500',
    marginRight: 6,
    letterSpacing: 1,
  },
});
