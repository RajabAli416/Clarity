import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  ScrollView,
  Platform,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Function to get darker shade of accent color
const getDarkerAccentShade = (accentColor: string) => {
  const colorMap: { [key: string]: string } = {
    '#8FBC8F': '#6B9B6B', // Darker sage green
    '#D2691E': '#B8561A', // Darker burnt orange
    '#DAA520': '#C1941E', // Darker goldenrod
    '#9370DB': '#7A5BC7', // Darker medium purple
    '#20B2AA': '#1A9B94', // Darker light sea green
  };
  return colorMap[accentColor] || '#333'; // Fallback to dark gray
};

// Function to render title with highlighted buzzwords
const renderTitleWithBuzzwords = (title: string, buzzwords: string[], accentColor: string, backgroundColor: string) => {
  let parts = [];
  let lastIndex = 0;
  const darkerAccentShade = getDarkerAccentShade(accentColor);

  buzzwords.forEach((buzzword, index) => {
    const buzzwordIndex = title.indexOf(buzzword);
    if (buzzwordIndex !== -1) {
      // Add text before buzzword
      if (buzzwordIndex > lastIndex) {
        parts.push(
          <Text key={`text-${index}`} style={[styles.titleText, { color: accentColor }]}>
            {title.substring(lastIndex, buzzwordIndex)}
          </Text>
        );
      }

      // Add highlighted buzzword
      parts.push(
        <Text key={`buzzword-${index}`} style={[styles.titleText, styles.buzzwordText, { color: darkerAccentShade }]}>
          {buzzword}
        </Text>
      );

      lastIndex = buzzwordIndex + buzzword.length;
    }
  });

  // Add remaining text
  if (lastIndex < title.length) {
    parts.push(
      <Text key="text-end" style={[styles.titleText, { color: accentColor }]}>
        {title.substring(lastIndex)}
      </Text>
    );
  }

  return <Text style={styles.titleContainer}>{parts}</Text>;
};

const WELCOME_SLIDES = [
  {
    id: 1,
    title: 'Personalize Your Mental Health State With AI',
    accentColor: '#8FBC8F', // Sage green
    backgroundColor: '#F5F5DC', // Beige/cream
    image: require('@/assets/images/happy_girl.328Z.png'),
    stepNumber: 1,
    imagePosition: {
      bottom: -135,
      left: -45,
      width: SCREEN_WIDTH * 1.2,
      height: SCREEN_HEIGHT * 0.6 * 1.2,
    },
    buzzwords: ['Mental Health', 'AI'],
    gradientColors: ['#E6E6FA', '#FFB6C1'], // Soft lavender to soft blush pink
    gradientDirection: ['top', 'bottom'], // Top to bottom
  },
  {
    id: 2,
    title: 'Discover Your Emotional Patterns',
    accentColor: '#D2691E', // Burnt orange
    backgroundColor: '#FFF8DC', // Cream
    image: require('@/assets/images/girl_floating.242Z.png'),
    stepNumber: 2,
    imagePosition: {
      bottom: -100,
      left: -75,
      width: SCREEN_WIDTH * 1.5,
      height: SCREEN_HEIGHT * 0.6 * 1.5,
    },
    buzzwords: ['Emotional Patterns'],
    gradientColors: ['#E6E6FA', '#FFB6C1'], // Soft lavender to soft blush pink
    gradientDirection: ['top', 'bottom'], // Top to bottom
  },
  {
    id: 3,
    title: 'Track and Visualize Your Progress',
    accentColor: '#DAA520', // Goldenrod
    backgroundColor: '#FFFACD', // Lemon chiffon
    image: require('@/assets/images/guy_smile.116Z.png'),
    stepNumber: 3,
    imagePosition: {
      bottom: -135,
      left: -40,
      width: SCREEN_WIDTH * 1.2,
      height: SCREEN_HEIGHT * 0.6 * 1.2,
    },
    buzzwords: ['Progress'],
    gradientColors: ['#E6E6FA', '#FFB6C1'], // Soft lavender to soft blush pink
    gradientDirection: ['top', 'bottom'], // Top to bottom
  },
  {
    id: 4,
    title: 'Grow Through Gamified Progress',
    accentColor: '#9370DB', // Medium purple
    backgroundColor: '#E6E6FA', // Lavender
    image: require('@/assets/images/girl_frolicking.460Z.png'),
    stepNumber: 4,
    imagePosition: {
      bottom: -135,
      left: -25,
      width: SCREEN_WIDTH * 1.2,
      height: SCREEN_HEIGHT * 0.6 * 1.2,
    },
    buzzwords: ['Gamified'],
    gradientColors: ['#E6E6FA', '#FFB6C1'], // Soft lavender to soft blush pink
    gradientDirection: ['top', 'bottom'], // Top to bottom
  },
  {
    id: 5,
    title: 'Start Your Wellness Journey',
    accentColor: '#20B2AA', // Light sea green
    backgroundColor: '#F0FFFF', // Azure
    image: require('@/assets/images/guy_waving.292Z.png'),
    stepNumber: 5,
    imagePosition: {
      bottom: -135,
      left: -60,
      width: SCREEN_WIDTH * 1.2,
      height: SCREEN_HEIGHT * 0.6 * 1.2,
    },
    buzzwords: ['Wellness Journey'],
    gradientColors: ['#E6E6FA', '#FFB6C1'], // Soft lavender to soft blush pink
    gradientDirection: ['top', 'bottom'], // Top to bottom
  },
];

export default function WelcomeScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const gradientProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate gradient transition when slide changes
    if (currentIndex > 0) {
      Animated.timing(gradientProgress, {
        toValue: 1,
        duration: 400,
        useNativeDriver: false,
      }).start();
    }
  }, [currentIndex]);

  const handleNext = () => {
    if (currentIndex < WELCOME_SLIDES.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      scrollViewRef.current?.scrollTo({
        x: nextIndex * SCREEN_WIDTH,
        animated: true,
      });

      // Reset gradient animation
      gradientProgress.setValue(0);

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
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
        }),
      ]).start();
    } else {
      handleGetStarted();
    }
  };

  const handleSkip = () => {
    handleGetStarted();
  };

  const handleGetStarted = async () => {
    try {
      // Mark welcome as completed
      // COMMENTED OUT FOR TESTING: Welcome will show every time
      // await AsyncStorage.setItem('welcomeCompleted', 'true');
      router.replace('/login');
    } catch (error) {
      console.error('Error saving welcome status:', error);
      router.replace('/login');
    }
  };

  const handleScroll = (event: any) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / SCREEN_WIDTH);
    if (index !== currentIndex && index >= 0 && index < WELCOME_SLIDES.length) {
      setCurrentIndex(index);
    }
  };

  const currentSlide = WELCOME_SLIDES[currentIndex];

  return (
    <LinearGradient
      colors={currentSlide.gradientColors as [string, string]}
      start={{ x: currentSlide.gradientDirection[0] === 'top' ? 0.5 : currentSlide.gradientDirection[0] === 'left' ? 0 : currentSlide.gradientDirection[0] === 'topLeft' ? 0 : 1, y: currentSlide.gradientDirection[0] === 'top' ? 0 : currentSlide.gradientDirection[0] === 'bottom' ? 1 : currentSlide.gradientDirection[0] === 'topLeft' ? 0 : currentSlide.gradientDirection[0] === 'topRight' ? 0 : 0.5 }}
      end={{ x: currentSlide.gradientDirection[1] === 'bottom' ? 0.5 : currentSlide.gradientDirection[1] === 'right' ? 1 : currentSlide.gradientDirection[1] === 'bottomRight' ? 1 : 0, y: currentSlide.gradientDirection[1] === 'bottom' ? 1 : currentSlide.gradientDirection[1] === 'top' ? 0 : currentSlide.gradientDirection[1] === 'bottomRight' ? 1 : currentSlide.gradientDirection[1] === 'bottomLeft' ? 1 : 0.5 }}
      style={styles.container}
    >
      {/* Skip Button */}
      {currentIndex < WELCOME_SLIDES.length - 1 && (
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      )}

      {/* Content ScrollView */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {WELCOME_SLIDES.map((slide, index) => (
          <View key={slide.id} style={styles.slide}>
            {/* Upper Image Section - 60% */}
            <View style={styles.upperSection}>
              {/* Large Image - Custom Position */}
              <Image
                source={slide.image}
                style={[styles.fullImage, slide.imagePosition]}
                resizeMode="contain"
              />
            </View>

            {/* Lower Text Section - 40% with Curved Top */}
            <View style={[styles.lowerSection, { backgroundColor: slide.backgroundColor }]}>
              <View style={styles.textContent}>
                {/* Text Content - Only Title with Buzzwords */}
                <View style={styles.textContentDirect}>
                  {renderTitleWithBuzzwords(slide.title, slide.buzzwords, slide.accentColor, slide.backgroundColor)}
                </View>
              </View>

              {/* Arrow Button in Bottom Right of Lower Section */}
              <TouchableOpacity
                style={[styles.arrowButton, { backgroundColor: slide.accentColor }]}
                onPress={handleNext}
                activeOpacity={0.8}
              >
                <ChevronRight size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Progress Bar - Fixed at Bottom */}
      <View style={styles.progressSection}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${((currentIndex + 1) / WELCOME_SLIDES.length) * 100}%`,
                backgroundColor: currentSlide.accentColor,
              }
            ]}
          />
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  skipButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    right: 24,
    zIndex: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  skipText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    width: SCREEN_WIDTH,
    flex: 1,
  },
  upperSection: {
    flex: 0.6, // Takes up 60% of screen (now for images)
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  textContent: {
    alignItems: 'center',
    width: '100%',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 32,
  },
  description: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '400',
  },
  lowerSection: {
    flex: 0.4, // Takes up 40% of screen (now for text)
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 20,
    marginTop: -60, // Increased overlap to eliminate white space
    borderTopLeftRadius: SCREEN_WIDTH * 1.2, // Deeper curve like circle cap
    borderTopRightRadius: SCREEN_WIDTH * 1.2, // Deeper curve like circle cap
  },
  fullImage: {
    position: 'absolute',
  },
  arrowButton: {
    position: 'absolute',
    bottom: 80, // Moved up to avoid progress bar overlap
    right: 40,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  progressSection: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 50 : 30,
    left: 32,
    right: 32,
    height: 4,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E5E5E5',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  textContentDirect: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  titleContainer: {
    textAlign: 'center',
    lineHeight: 36,
  },
  titleText: {
    fontSize: 30,
    fontWeight: 'bold',
  },
  buzzwordText: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    color: '#333', // Will be overridden by accent color
    fontWeight: 'bold',
  },
});