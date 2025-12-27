import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Image } from 'react-native';
import { colors, spacing } from '@/constants/designSystem';
import { createTextStyle } from '@/utils/styles';
import { LinearGradient } from 'expo-linear-gradient';

interface LoadingStateProps {
  message?: string;
  size?: 'small' | 'large';
  color?: string;
}

export default function LoadingState({ 
  message = "Loading", 
  size = "large",
  color = colors.primary.pastelPurple 
}: LoadingStateProps) {
  const logoSpinAnim = useRef(new Animated.Value(0)).current;
  const gradientAnim = useRef(new Animated.Value(0)).current;

  // Start continuous logo spin animation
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

  // Start animated gradient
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

  return (
    <View style={styles.container}>
      <View style={styles.gradientBackground}>
        <View style={styles.lightLavenderBackground} />
      </View>
      
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Animated.Image 
            source={require('@/assets/images/icon.png')} 
            resizeMode="contain" 
            style={[
              styles.logo,
              {
                opacity: 0.6,
                transform: [{
                  rotate: logoSpinAnim.interpolate({
                    inputRange: [0, 360],
                    outputRange: ['0deg', '360deg'],
                    extrapolate: 'extend',
                  })
                }]
              }
            ]} 
          />
        </View>
        <Text style={styles.message}>{message}</Text>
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
  },
  lightLavenderBackground: {
    flex: 1,
    backgroundColor: '#F5F3FF', // Really light lavender
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  logoContainer: {
    width: 120,
    height: 120,
    marginBottom: spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 120,
    height: 120,
  },
  message: {
    ...createTextStyle('body'),
    color: colors.text.primary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
