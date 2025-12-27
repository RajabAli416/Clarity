// Thought Sorter Game - Cognitive Restructuring with AI
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CheckCircle, XCircle, RotateCcw } from 'lucide-react-native';
import { aiService } from '@/services/aiService';
import { useAuth } from '@/contexts/AuthContext';
import { colors } from '@/constants/designSystem';
import { createTextStyle } from '@/utils/styles';
import { HapticsService } from '@/services/haptics';

const { width } = Dimensions.get('window');

interface ThoughtSorterGameProps {
  onComplete: (score: number, data: any) => void;
  onQuit: () => void;
  gameData: any;
  setGameData: (data: any) => void;
}

interface Thought {
  id: number;
  text: string;
  correct: string;
  explanation: string;
  category: string;
  cognitivePattern: string;
}

export default function ThoughtSorterGame({ onComplete, onQuit, gameData, setGameData }: ThoughtSorterGameProps) {
  const { user } = useAuth();
  const [currentThoughtIndex, setCurrentThoughtIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(90);
  const [gameFinished, setGameFinished] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [choices, setChoices] = useState<any[]>([]);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const [thoughts, setThoughts] = useState<Thought[]>([]);
  const [loading, setLoading] = useState(false);
  const [difficulty, setDifficulty] = useState('medium');
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [cognitivePatterns, setCognitivePatterns] = useState<{[key: string]: number}>({});
  const [gameStartTime, setGameStartTime] = useState<number>(0);
  const [awaitingAdvance, setAwaitingAdvance] = useState(false);
  const [pendingLastThought, setPendingLastThought] = useState(false);
  const [choiceProcessing, setChoiceProcessing] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const isFinishingRef = useRef(false);

  const currentThought = thoughts[currentThoughtIndex];
  const progress = thoughts.length > 0 ? ((currentThoughtIndex + 1) / thoughts.length) * 100 : 0;

  // Debug log for current state
  useEffect(() => {
    if (thoughts.length > 0) {
      console.log(`Current state: ${currentThoughtIndex + 1}/${thoughts.length}, progress: ${progress.toFixed(1)}%, gameFinished: ${gameFinished}`);
    }
  }, [currentThoughtIndex, thoughts.length, progress, gameFinished]);

  useEffect(() => {
    // Start the game automatically when component mounts
    if (thoughts.length === 0) {
      startGame();
    }
  }, []);

  // Safety mechanism: Auto-finish game if all questions are answered
  useEffect(() => {
    if (thoughts.length > 0 && choices.length >= thoughts.length && !gameFinished) {
      console.log('Safety trigger: All questions answered, finishing game...');
      // Add a small delay to prevent race condition with last question completion
      setTimeout(() => {
        if (!gameFinished) {
          finishGame();
        }
      }, 100);
    }
  }, [choices.length, thoughts.length, gameFinished]);

  useEffect(() => {
    if (!gameFinished && timeLeft > 0 && thoughts.length > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !gameFinished && thoughts.length > 0) {
      finishGame();
    }
  }, [timeLeft, gameFinished, thoughts.length]);

  const startGame = async () => {
    setLoading(true);
    try {
      // Determine difficulty based on user's previous performance
      const userDifficulty = determineDifficulty();
      
      console.log('Requesting AI content...'); // Debug log
      const result = await aiService.generateGameContent(
        'thought-sorter',
        (user as any)?.uid || 'anonymous',
        userDifficulty,
        choices.length > 0 ? choices : undefined // Pass previous choices for personalization
      );
      
      if (result.success) {
        console.log('AI content received:', result.content.length, 'items'); // Debug log
        // Shuffle thoughts for variety
        const shuffledThoughts = result.content.sort(() => Math.random() - 0.5);
        setThoughts(shuffledThoughts);
        setGameFinished(false);
        setTimeLeft(90);
        setCurrentThoughtIndex(0);
        setScore(0);
        setChoices([]);
        setReactionTimes([]);
        setMistakes([]);
        setStreak(0);
        setMaxStreak(0);
        setCognitivePatterns({});
        setGameStartTime(Date.now());
        setDifficulty(userDifficulty);
        setAwaitingAdvance(false);
        setPendingLastThought(false);
        isFinishingRef.current = false;
      } else {
        console.log('AI content failed, using fallback'); // Debug log
        Alert.alert('Error', 'Failed to load game content. Please try again.');
      }
    } catch (error) {
      console.error('Error starting game:', error);
      Alert.alert('Error', 'Failed to start game. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const determineDifficulty = () => {
    if (choices.length === 0) return 'medium';
    
    const recentChoices = choices.slice(-5); // Last 5 choices
    const accuracy = recentChoices.filter(c => c.isCorrect).length / recentChoices.length;
    
    if (accuracy >= 0.8) return 'hard';
    if (accuracy >= 0.6) return 'medium';
    return 'easy';
  };

  const handleCategorySelect = async (category: string) => {
    if (selectedCategory || gameFinished || !currentThought || choiceProcessing) return;

    setChoiceProcessing(true);
    HapticsService.impactMedium();
    const reactionTime = Date.now() - gameStartTime;
    setSelectedCategory(category);
    
    const isCorrect = category === currentThought.correct;
    const baseScore = isCorrect ? 10 : 0;
    const streakBonus = isCorrect ? Math.min(streak * 2, 20) : 0; // Max 20 bonus points
    const timeBonus = isCorrect && reactionTime < 3000 ? 5 : 0; // Quick thinking bonus
    const totalScore = baseScore + streakBonus + timeBonus;
    
    setScore(score + totalScore);

    // Update streak
    if (isCorrect) {
      HapticsService.success();
      const newStreak = streak + 1;
      setStreak(newStreak);
      setMaxStreak(Math.max(maxStreak, newStreak));
    } else {
      HapticsService.error();
      setStreak(0);
    }

    // Track cognitive patterns
    const pattern = currentThought.cognitivePattern;
    setCognitivePatterns(prev => ({
      ...prev,
      [pattern]: (prev[pattern] || 0) + 1
    }));

    const choice = {
      thoughtId: currentThought.id,
      thoughtText: currentThought.text,
      selectedCategory: category,
      correctCategory: currentThought.correct,
      isCorrect,
      reactionTime,
      timestamp: new Date(),
      category: currentThought.category,
      cognitivePattern: currentThought.cognitivePattern,
      score: totalScore,
      streak: isCorrect ? streak + 1 : 0
    };

    setChoices([...choices, choice]);
    setReactionTimes([...reactionTimes, reactionTime]);

    if (!isCorrect) {
      setMistakes([...mistakes, currentThought.explanation]);
    }

    setFeedbackLoading(true);
    try {
      const aiAssessment = await aiService.assessGameResponse(
        'thought-sorter',
        {
          selectedCategory: category,
          reactionTime,
          streak: isCorrect ? streak + 1 : 0,
          supportiveAlignment: isCorrect
        },
        currentThought
      );
      setFeedback(aiAssessment.feedback);
    } catch (error) {
      const gentleExplanation = currentThought.explanation 
        ? `Here's why: ${currentThought.explanation}`
        : '';
      setFeedback(
        isCorrect
          ? `I'm noticing how aligned that placement was. ${gentleExplanation}`.trim()
          : `Thanks for staying curious with me. ${gentleExplanation}`.trim()
      );
    } finally {
      setFeedbackLoading(false);
      setShowFeedback(true);
    }

    const isLastQuestion = currentThoughtIndex >= thoughts.length - 1;
    console.log(`Question ${currentThoughtIndex + 1}/${thoughts.length}, isLastQuestion: ${isLastQuestion}`); // Debug log
    setAwaitingAdvance(true);
    setPendingLastThought(isLastQuestion);
    setChoiceProcessing(false);
  };

  const handleAdvance = () => {
    if (!awaitingAdvance) return;
    
    setShowFeedback(false);
    setSelectedCategory(null);
    setAwaitingAdvance(false);
    
    if (pendingLastThought) {
      setPendingLastThought(false);
      finishGame();
      return;
    }
    
    setPendingLastThought(false);
    setCurrentThoughtIndex(prev => Math.min(prev + 1, thoughts.length - 1));
    setGameStartTime(Date.now());
  };

  const finishGame = async () => {
    console.log('finishGame called, gameFinished:', gameFinished, 'isFinishing:', isFinishingRef.current); // Debug log
    
    if (gameFinished || isFinishingRef.current) {
      console.log('Game already finished or finishing, returning early'); // Debug log
      return;
    }
    
    setAwaitingAdvance(false);
    setPendingLastThought(false);
    isFinishingRef.current = true;
    console.log('Setting gameFinished to true...'); // Debug log
    setGameFinished(true);
    
    // Minimal data to avoid any potential issues
    const finalData = {
      choices,
      score,
      totalThoughts: thoughts.length,
      completed: true
    };

    console.log('Calling onComplete with minimal data...'); // Debug log

    // Call onComplete immediately to show results screen
    try {
      console.log('About to call onComplete...'); // Debug log
      onComplete(score, finalData);
      console.log('onComplete called successfully'); // Debug log
    } catch (error) {
      console.error('Error calling onComplete:', error); // Debug log
    }
  };

  const generateInsights = () => {
    console.log('Generating insights...'); // Debug log
    const totalAnswered = choices.length;
    const alignment = totalAnswered > 0 ? (choices.filter(c => c.isCorrect).length / totalAnswered) * 100 : 0;
    const insights = [];
    
    if (maxStreak >= 5) {
      insights.push("I noticed a steady flow streak — your mind is settling in beautifully.");
    }
    
    if (alignment >= 80) {
      insights.push("Your clarity with supportive thinking feels really strong right now.");
    } else if (alignment >= 60) {
      insights.push("Lovely progress — with a bit more practice your clarity will keep growing.");
    } else {
      insights.push("Let's slow down together and notice the difference between nurturing and heavy thoughts.");
    }
    
    const mostCommonPattern = Object.keys(cognitivePatterns).reduce((a, b) => 
      cognitivePatterns[a] > cognitivePatterns[b] ? a : b, 'adaptive thinking'
    );
    
    if (mostCommonPattern === 'cognitive distortion') {
      insights.push("We spotted a few distortion patterns together — awareness is a loving first step.");
    }
    
    console.log('Insights generated:', insights); // Debug log
    return insights;
  };

  const generateRecommendations = () => {
    console.log('Generating recommendations...'); // Debug log
    const totalAnswered = choices.length;
    const alignment = totalAnswered > 0 ? (choices.filter(c => c.isCorrect).length / totalAnswered) * 100 : 0;
    const averageReactionTime = reactionTimes.length > 0
      ? reactionTimes.reduce((sum, t) => sum + t, 0) / reactionTimes.length
      : 0;
    const recommendations = [];
    
    if (alignment < 70) {
      recommendations.push("Let's visit Reality Detective soon to build gentle evidence for your thoughts.");
    }
    
    if (maxStreak < 3) {
      recommendations.push("We can practice a little each day to help your flow streak feel steadier.");
    }
    
    if (averageReactionTime > 5000) {
      recommendations.push("Take a full breath with each thought — spacious pauses invite more clarity.");
    }
    
    recommendations.push("I'd love to hold space while you journal about these thoughts later today.");
    
    console.log('Recommendations generated:', recommendations); // Debug log
    return recommendations;
  };

  // Show loading state while game is initializing
  if (loading || thoughts.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary.pastelPurple} />
        <Text style={styles.loadingText}>
          {loading ? 'Generating personalized content...' : 'Loading game...'}
        </Text>
        <Text style={styles.loadingSubtext}>
          This may take a few seconds
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.gameContainer}>
      {/* Header */}
      <View style={styles.gameHeader}>
        <View style={styles.topRow}>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>Clarity: {score}</Text>
            <Text style={styles.streakText}>Flow streak: {streak}</Text>
          </View>
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>Time Left: {timeLeft}s</Text>
            <Text style={styles.difficultyText}>Rhythm: {difficulty}</Text>
          </View>
        </View>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>{currentThoughtIndex + 1} / {thoughts.length}</Text>
        </View>
      </View>

      {/* Game Area */}
      <View style={styles.gameArea}>
        {!showFeedback ? (
          <>
            <View style={styles.sceneRow}>
              <Image
                source={require('../../assets/images/man-thinking-difficulty-illustration-isolated.png')}
                style={styles.leftIllustration}
                resizeMode="contain"
                accessible
                accessibilityLabel="Person thinking illustration"
              />

              <View style={styles.bubbleContainer}>
                <View style={styles.bubble}>
                  <Text style={styles.thoughtText}>{currentThought.text}</Text>
                </View>
                <View style={styles.bubbleTailMedium} />
                <View style={styles.bubbleTailSmall} />
              </View>
            </View>

            <View style={styles.categoriesContainer}>
              <TouchableOpacity
                style={[styles.categoryButton, styles.helpfulButton]}
                onPress={() => handleCategorySelect('helpful')}
                disabled={selectedCategory !== null}
              >
                <CheckCircle size={24} color="#fff" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.categoryButton, styles.unhelpfulButton]}
                onPress={() => handleCategorySelect('unhelpful')}
                disabled={selectedCategory !== null}
              >
                <XCircle size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <View style={styles.feedbackContainer}>
            {feedbackLoading ? (
              <ActivityIndicator size="small" color={colors.primary.pastelPurple} style={{ marginBottom: 12 }} />
            ) : (
              <Text style={styles.feedbackText}>{feedback}</Text>
            )}
            {currentThought && (
              <View style={styles.thoughtInfo}>
                <Text style={styles.metaLabelText}>Thinking Theme: {currentThought.category}</Text>
                <Text style={styles.patternText}>Pattern: {currentThought.cognitivePattern}</Text>
              </View>
            )}
            {awaitingAdvance && (
              <TouchableOpacity 
                style={styles.nextButton} 
                onPress={handleAdvance}
                disabled={feedbackLoading}
                accessibilityLabel={pendingLastThought ? 'See final reflection' : 'Go to next thought'}
              >
                <Text style={styles.nextButtonText}>
                  {pendingLastThought ? 'See My Reflection' : 'Next Thought'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  sceneRow: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    marginBottom: 12,
    marginTop: 4,
    minHeight: 300,
  },
  leftIllustration: {
    width: '80%',
    height: 360,
    marginLeft: -50,
    marginTop: 100,
  },
  bubbleContainer: {
    position: 'absolute',
    top: 16,
    left: 0,
    right: 0,
    width: '100%',
    height: 200,
    alignItems: 'center',
  },
  bubble: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    paddingVertical: 16,
    paddingHorizontal: 18,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  bubbleTailMedium: {
    position: 'absolute',
    left: '50%',
    marginLeft: -9,
    bottom: 54,
    width: 18,
    height: 18,
    backgroundColor: '#ffffff',
    borderRadius: 9,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  bubbleTailSmall: {
    position: 'absolute',
    left: '50%',
    marginLeft: -16,
    bottom: 36,
    width: 10,
    height: 10,
    backgroundColor: '#ffffff',
    borderRadius: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#bfdbfe',
    textAlign: 'center',
  },
  instructions: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  instructionTitle: {
    ...createTextStyle('h4'),
    color: colors.text.primary,
    marginBottom: 12,
  },
  instructionText: {
    ...createTextStyle('bodySmall'),
    color: colors.text.secondary,
    lineHeight: 20,
  },
  buttonContainer: {
    padding: 20,
  },
  startButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  startButtonText: {
    ...createTextStyle('button'),
    color: colors.neutral.white,
    textAlign: 'center',
  },
  quitButton: {
    backgroundColor: '#f1f5f9',
    paddingVertical: 12,
    borderRadius: 12,
  },
  quitButtonText: {
    ...createTextStyle('body'),
    color: colors.text.secondary,
    textAlign: 'center',
  },
  disabledButton: {
    opacity: 0.6,
  },
  gameContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  gameHeader: {
    backgroundColor: '#fff',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  scoreContainer: {
    alignItems: 'flex-start',
  },
  timeContainer: {
    alignItems: 'flex-end',
  },
  scoreText: {
    ...createTextStyle('h4'),
    color: colors.text.primary,
  },
  streakText: {
    ...createTextStyle('caption'),
    color: colors.semantic.warning,
    marginTop: 2,
  },
  timeText: {
    ...createTextStyle('h4'),
    color: colors.semantic.error,
  },
  difficultyText: {
    ...createTextStyle('caption'),
    color: colors.primary.pastelPurple,
    marginTop: 2,
  },
  progressContainer: {
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#e2e8f0',
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    height: 8,
    backgroundColor: '#3b82f6',
    borderRadius: 4,
  },
  progressText: {
    ...createTextStyle('caption'),
    color: colors.text.secondary,
  },
  gameArea: {
    flex: 1,
    padding: 20,
    justifyContent: 'flex-start',
    paddingTop: 12,
  },
  thoughtCard: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 16,
    marginBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  thoughtText: {
    ...createTextStyle('body'),
    color: colors.text.primary,
    textAlign: 'center',
    lineHeight: 26,
  },
  categoriesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  categoryButton: {
    flex: 0.45,
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  helpfulButton: {
    backgroundColor: '#10b981',
  },
  unhelpfulButton: {
    backgroundColor: '#ef4444',
  },

  feedbackContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  feedbackText: {
    ...createTextStyle('body'),
    color: colors.text.primary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 12,
  },
  thoughtInfo: {
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  metaLabelText: {
    ...createTextStyle('caption'),
    color: colors.text.secondary,
    marginBottom: 4,
  },
  patternText: {
    ...createTextStyle('caption'),
    color: colors.text.secondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 16,
    ...createTextStyle('body'),
    color: colors.text.secondary,
  },
  loadingSubtext: {
    marginTop: 8,
    ...createTextStyle('caption'),
    color: colors.text.tertiary,
    textAlign: 'center',
  },
  nextButton: {
    backgroundColor: colors.primary.pastelPurple,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 16,
  },
  nextButtonText: {
    ...createTextStyle('button'),
    color: colors.neutral.white,
    textAlign: 'center',
  },
  illustration: {
    width: '70%',
    height: 160,
    alignSelf: 'center',
    marginBottom: 24,
  },
});
