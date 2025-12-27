import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Animated,
  Dimensions,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { colors, typography, spacing, borderRadius, shadows } from '@/constants/designSystem';
import { useAuth } from '@/contexts/AuthContext';
import { DatabaseService } from '@/services/databaseService';
import { MoodEntry } from '@/types/user';
import { useDailyMoodCheck } from '@/hooks/useDailyMoodCheck';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { SvgXml } from 'react-native-svg';

const { width } = Dimensions.get('window');

const MOOD_EMOJIS = [
  { emoji: require('@/assets/images/angry.png'), label: 'Very Low', value: 1 },
  { emoji: require('@/assets/images/sad.png'), label: 'Low', value: 2 },
  { emoji: require('@/assets/images/neutral.png'), label: 'Neutral', value: 3 },
  { emoji: require('@/assets/images/smiley.png'), label: 'Good', value: 4 },
  { emoji: require('@/assets/images/happy.png'), label: 'Great', value: 5 },
];

const MOOD_COLORS = {
  1: '#FF6B6B', // Red
  2: '#FF8E53', // Orange
  3: '#FFD93D', // Yellow
  4: '#6BCF7F', // Light Green
  5: '#4ECDC4', // Dark Green
};

export default function MoodCheckScreen() {
  const { user } = useAuth();
  const { markMoodCheckCompleted } = useDailyMoodCheck();
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [scaleAnim] = useState(new Animated.Value(0));
  const [buttonAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    // Animate the mood scale in
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleMoodSelect = (moodValue: number) => {
    setSelectedMood(moodValue);
    
    // Animate button appearance
    Animated.spring(buttonAnim, {
      toValue: 1,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    }).start();
    
    // Add haptic feedback for better UX
    // HapticFeedback.impact(HapticFeedback.ImpactFeedbackStyle.Light);
  };

  const handleSubmit = async () => {
    if (!selectedMood || !user) return;

    setIsSubmitting(true);

    try {
      // Add mood entry to the separate moodHistory collection
      await DatabaseService.addMoodEntry(user.id, selectedMood);

      // Mark mood check as completed
      await markMoodCheckCompleted();

      // Navigate back to main app
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Error submitting mood check:', error);
      setIsSubmitting(false);
    }
  };

  const handleSkip = () => {
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#9575CD', '#5A8DEE', '#4DB6AC']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>How are you feeling today?</Text>
            <Text style={styles.subtitle}>
              Take a moment to check in with yourself
            </Text>
          </View>

          {/* Mood Scale */}
          <Animated.View 
            style={[
              styles.moodContainer,
              {
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            
            <View style={styles.gaugeContainer}>
              <Svg width={500} height={400} viewBox="0 0 300 200">
                {/* Semi-circular gauge background */}
                <Path
                  d="M 50 150 A 100 100 0 0 1 250 150"
                  stroke="#E0E0E0"
                  strokeWidth="8"
                  fill="none"
                />
                
                {/* Mood segments */}
                {MOOD_EMOJIS.map((mood, index) => {
                  const startAngle = 180 + (index * 36); // Start from left, 36 degrees per segment
                  const endAngle = startAngle + 36;
                  const radius = 100;
                  const centerX = 150;
                  const centerY = 150;
                  
                  const startX = centerX + radius * Math.cos((startAngle * Math.PI) / 180);
                  const startY = centerY + radius * Math.sin((startAngle * Math.PI) / 180);
                  const endX = centerX + radius * Math.cos((endAngle * Math.PI) / 180);
                  const endY = centerY + radius * Math.sin((endAngle * Math.PI) / 180);
                  
                  const largeArcFlag = 36 > 180 ? 1 : 0;
                  
                  return (
                    <Path
                      key={mood.value}
                      d={`M ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY}`}
                      stroke={MOOD_COLORS[mood.value as keyof typeof MOOD_COLORS]}
                      strokeWidth="20"
                      fill="none"
                      strokeLinecap="round"
                    />
                  );
                })}
                
                {/* Pointer */}
                {selectedMood && (
                  <G>
                    <Circle
                      cx="150"
                      cy="150"
                      r="12"
                      fill="#000"
                    />
                    <Path
                      d={`M 150 150 L ${150 + 70 * Math.cos(((180 + (selectedMood - 1) * 36 + 18) * Math.PI) / 180)} ${150 + 70 * Math.sin(((180 + (selectedMood - 1) * 36 + 18) * Math.PI) / 180)}`}
                      stroke="#000"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </G>
                )}
              </Svg>
              
              
              {/* Emojis positioned to sit just on top of the scale */}
              <View style={styles.emojiContainer}>
                {MOOD_EMOJIS.map((mood, index) => {
                  const angle = 180 + (index * 36) + 18; // Center of each segment
                  const baseRadius = 80;
                  const gaugeStrokeWidth = 20;
                  const emojiSize = 40;
                  // Position so emoji visually sits on the arc: base radius + half stroke + half emoji - small inset
                  const emojiRadius = baseRadius + (gaugeStrokeWidth / 2) + (emojiSize / 2) - 2;
                  const x = Math.cos((angle * Math.PI) / 180) * emojiRadius;
                  const y = Math.sin((angle * Math.PI) / 180) * emojiRadius;
                  
                  // Scale up the positioning to match the larger container
                  const scaleX = 300 / 200; // 1.33
                  const scaleY = 300 / 200; // 1.5
                  
                  return (
                    <TouchableOpacity
                      key={mood.value}
                      style={{
                        position: 'absolute',
                        left: (150 + x) * scaleX - 50,
                        top: (150 + y) * scaleY - 20,
                        width: 50,
                        height: 50,
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 10,
                      }}
                      onPress={() => handleMoodSelect(mood.value)}
                      activeOpacity={0.7}
                    >
                      <Image 
                        source={mood.emoji} 
                        style={{ width: 60, height: 60 }}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </Animated.View>

          {/* Action Buttons */}
          <Animated.View 
            style={[
              styles.buttonContainer,
              {
                opacity: buttonAnim,
                transform: [{ translateY: buttonAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [50, -70],
                })}],
              },
            ]}
          >
            {selectedMood && (
              <TouchableOpacity
                style={[
                  styles.submitButton,
                  { backgroundColor: MOOD_COLORS[selectedMood as keyof typeof MOOD_COLORS] },
                ]}
                onPress={handleSubmit}
                disabled={isSubmitting}
                activeOpacity={0.8}
              >
                <Text style={styles.submitButtonText}>
                  {isSubmitting ? 'Saving...' : 'Continue'}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.skipButton}
              onPress={handleSkip}
              activeOpacity={0.7}
            >
              <Text style={styles.skipButtonText}>Skip for now</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </LinearGradient>
    </SafeAreaView>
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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginTop: spacing['2xl'],
  },
  title: {
    ...typography.styles.h2,
    color: colors.neutral.white,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.styles.body,
    color: colors.neutral.white,
    textAlign: 'center',
    opacity: 0.9,
  },
  moodContainer: {
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  scaleLabel: {
    ...typography.styles.body,
    color: colors.neutral.white,
    textAlign: 'center',
    marginBottom: spacing.xl,
    opacity: 0.9,
  },
  gaugeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 400,
    height: 300,
    position: 'relative',
  },
  emojiContainer: {
    position: 'absolute',
    width: 400,
    height: 300,
  },
  buttonContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  submitButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing['2xl'],
    borderRadius: borderRadius.full,
    marginBottom: spacing.lg,
    minWidth: 200,
    alignItems: 'center',
    ...shadows.lg,
  },
  submitButtonText: {
    ...typography.styles.button,
    color: colors.neutral.white,
    fontSize: 18,
  },
  skipButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  skipButtonText: {
    ...typography.styles.body,
    color: colors.neutral.white,
    opacity: 0.7,
    textDecorationLine: 'underline',
  },
});
