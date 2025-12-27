import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Heart, X, ChevronRight } from 'lucide-react-native';
import { colors, typography, spacing, borderRadius } from '@/constants/designSystem';
import { createTextStyle } from '@/utils/styles';

const { width } = Dimensions.get('window');

interface MoodReminderPopupProps {
  visible: boolean;
  onDismiss: () => void;
  onNavigateToMoodCheck: () => void;
  userName?: string;
}

export default function MoodReminderPopup({
  visible,
  onDismiss,
  onNavigateToMoodCheck,
  userName = 'there'
}: MoodReminderPopupProps) {
  const slideAnim = useRef(new Animated.Value(300)).current; // Start off-screen
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (visible) {
      // Slide in from right with bounce effect
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        })
      ]).start();

      // Auto-dismiss after 5 seconds
      const autoDismissTimer = setTimeout(() => {
        onDismiss();
      }, 5000);

      return () => clearTimeout(autoDismissTimer);
    } else {
      // Slide out to right
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 300,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 300,
          useNativeDriver: true,
        })
      ]).start();
    }
  }, [visible, onDismiss]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.bubbleContainer,
        {
          transform: [
            { translateX: slideAnim },
            { scale: scaleAnim }
          ]
        }
      ]}
    >
      <LinearGradient
        colors={['#8b5cf6', '#6366f1', '#4f46e5']}
        style={styles.bubble}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Close button */}
        <TouchableOpacity
          style={styles.closeButton}
          onPress={onDismiss}
          activeOpacity={0.7}
        >
          <X size={16} color="#ffffff" />
        </TouchableOpacity>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Heart size={20} color="#ffffff" />
          </View>
          
          <View style={styles.textContainer}>
            <Text style={styles.title}>
              Hey {userName}! 👋
            </Text>
            
            <Text style={styles.message}>
              Don't forget to check in with your mood today
            </Text>
          </View>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={onNavigateToMoodCheck}
            activeOpacity={0.8}
          >
            <ChevronRight size={16} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bubbleContainer: {
    position: 'absolute',
    top: 100,
    right: 16,
    zIndex: 1000,
    maxWidth: width * 0.8,
  },
  bubble: {
    borderRadius: 20,
    padding: 16,
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  closeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1001,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 20, // Space for close button
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    ...createTextStyle('h4'),
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  message: {
    ...createTextStyle('body'),
    color: '#ffffff',
    fontSize: 13,
    opacity: 0.9,
    lineHeight: 18,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
});
