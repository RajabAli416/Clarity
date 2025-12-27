// Emotion Bubbles Game - Emotion Recognition with AI
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  PanResponder,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Heart, Smile, Frown, Angry, Meh, Surprised } from 'lucide-react-native';
import { aiService } from '@/services/aiService';
import { useAuth } from '@/contexts/AuthContext';
import { colors } from '@/constants/designSystem';
import { HapticsService } from '@/services/haptics';

const { width, height } = Dimensions.get('window');

interface EmotionBubblesGameProps {
  onComplete: (score: number, data: any) => void;
  onQuit: () => void;
  gameData: any;
  setGameData: (data: any) => void;
}

interface Bubble {
  id: number;
  x: number;
  y: number;
  emotion: string;
  size: number;
  color: string;
  animatedValue: Animated.Value;
}

interface Scenario {
  id: number;
  trigger: string;
  emotion: string;
  intensity: number;
  regulation_tip: string;
  options: string[];
}

const emotions = [
  { name: 'Happy', icon: Smile, color: '#fbbf24', emoji: '😊' },
  { name: 'Sad', icon: Frown, color: '#3b82f6', emoji: '😢' },
  { name: 'Angry', icon: Angry, color: '#ef4444', emoji: '😠' },
  { name: 'Surprised', icon: Surprised, color: '#8b5cf6', emoji: '😲' },
  { name: 'Neutral', icon: Meh, color: '#6b7280', emoji: '😐' },
  { name: 'Excited', icon: Heart, color: '#f59e0b', emoji: '🤩' },
];

export default function EmotionBubblesGame({ onComplete, onQuit, gameData, setGameData }: EmotionBubblesGameProps) {
  const { user } = useAuth();
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(90);
  const [gameFinished, setGameFinished] = useState(false);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false); // kept for compatibility, not displayed
  const [feedback, setFeedback] = useState(''); // not displayed
  const [choices, setChoices] = useState<any[]>([]);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(false);
  const [gameStartTime, setGameStartTime] = useState<number>(0);
  const isFinishingRef = useRef(false);

  const currentScenario = scenarios[currentScenarioIndex];
  const progress = scenarios.length > 0 ? ((currentScenarioIndex + 1) / scenarios.length) * 100 : 0;

  // Auto-start game on mount
  useEffect(() => {
    if (scenarios.length === 0) {
      startGame();
    }
  }, []);

  // Safety mechanism: Auto-finish game if all scenarios are completed
  useEffect(() => {
    if (scenarios.length > 0 && choices.length >= scenarios.length && !gameFinished) {
      setTimeout(() => {
        if (!gameFinished) {
          finishGame();
        }
      }, 100);
    }
  }, [choices.length, scenarios.length, gameFinished]);

  // Timer
  useEffect(() => {
    if (!gameFinished && timeLeft > 0 && scenarios.length > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !gameFinished && scenarios.length > 0) {
      finishGame();
    }
  }, [timeLeft, gameFinished, scenarios.length]);

  useEffect(() => {
    if (scenarios.length > 0) {
      createBubbles();
    }
  }, [currentScenarioIndex, scenarios.length]);

  const createBubbles = () => {
    if (!currentScenario) return;

    const basePool = ['Happy', 'Sad', 'Angry', 'Surprised', 'Neutral', 'Excited'];
    const availableEmotions = currentScenario.options || basePool;
    // Ensure uniqueness, include correct emotion, and fill up to 6 from pool
    const uniqueSet = new Set<string>(availableEmotions);
    uniqueSet.add(currentScenario.emotion);
    for (const e of basePool) {
      if (uniqueSet.size >= 6) break;
      uniqueSet.add(e);
    }
    const uniqueOptions = Array.from(uniqueSet).slice(0, 6);
    // Shuffle once for variety
    const options = uniqueOptions
      .map(e => ({ e, s: Math.random() }))
      .sort((a, b) => a.s - b.s)
      .map(({ e }) => e);

    // Place bubbles on a circle inside safe bounds to prevent overlaps/out-of-bounds
    const safeLeft = 24;
    const safeRight = width - 24;
    const safeTop = 160;          // bring higher on screen
    const bottomPadding = 140;    // extra space at bottom
    const safeBottom = Math.max(safeTop + 240, height - bottomPadding); // keep above bottom controls

    const containerWidth = safeRight - safeLeft;
    const containerHeight = safeBottom - safeTop;
    const columns = 3;
    const rows = Math.ceil(options.length / columns);
    const cellPadding = 12;
    const cellWidth = Math.floor((containerWidth - cellPadding * (columns + 1)) / columns);
    const cellHeight = Math.floor((containerHeight - cellPadding * (rows + 1)) / Math.max(2, rows));
    const bubbleSize = Math.max(56, Math.min(88, Math.min(cellWidth, cellHeight)));

    const newBubbles: Bubble[] = options.map((emotion, i) => {
      const emotionData = emotions.find(e => e.name === emotion);
      return {
        id: i,
        x: 0,
        y: 0,
        emotion,
        size: bubbleSize,
        color: emotionData?.color || '#6b7280',
        animatedValue: new Animated.Value(0),
      };
    });

    setBubbles(newBubbles);

    // Animate bubbles appearing
    newBubbles.forEach((bubble, index) => {
      setTimeout(() => {
        Animated.spring(bubble.animatedValue, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }).start();
      }, index * 80);
    });
  };

  const determineDifficulty = () => {
    if (choices.length === 0) return 'medium';
    
    const recentChoices = choices.slice(-5);
    const accuracy = recentChoices.filter(c => c.isCorrect).length / recentChoices.length;
    
    if (accuracy >= 0.8) return 'hard';
    if (accuracy >= 0.6) return 'medium';
    return 'easy';
  };

  const startGame = async () => {
    setLoading(true);
    try {
      const userDifficulty = determineDifficulty();
      
      const result = await aiService.generateGameContent(
        'emotion-bubbles',
        user?.uid || 'anonymous',
        userDifficulty,
        choices.length > 0 ? choices : undefined
      );
      
      if (result.success) {
        // Transform AI content to match our interface
        const transformedScenarios = result.content.map((item: any, index: number) => ({
          id: item.id || index + 1,
          trigger: item.trigger,
          emotion: item.emotion,
          intensity: item.intensity,
          regulation_tip: item.regulation_tip,
          options: ['Happy', 'Sad', 'Angry', 'Surprised', 'Neutral', 'Excited'].filter(e => e !== item.emotion).slice(0, 3).concat([item.emotion])
        }));
        
        const shuffledScenarios = transformedScenarios.sort(() => Math.random() - 0.5);
        setScenarios(shuffledScenarios);
        setGameFinished(false);
        setTimeLeft(90);
        setCurrentScenarioIndex(0);
        setScore(0);
        setChoices([]);
        setReactionTimes([]);
        setMistakes([]);
        setGameStartTime(Date.now());
        isFinishingRef.current = false;
      } else {
        Alert.alert('Error', 'Failed to load game content. Please try again.');
      }
    } catch (error) {
      console.error('Error starting game:', error);
      Alert.alert('Error', 'Failed to start game. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBubblePress = (emotion: string) => {
    if (selectedEmotion || gameFinished || !currentScenario) return;

    HapticsService.impactMedium();
    const reactionTime = Date.now() - gameStartTime;
    setSelectedEmotion(emotion);
    
    const isCorrect = emotion === currentScenario.emotion;

    const choice = {
      scenarioId: currentScenario.id,
      situation: currentScenario.trigger,
      selectedEmotion: emotion,
      correctEmotion: currentScenario.emotion,
      isCorrect,
      reactionTime,
      timestamp: new Date()
    };

    setChoices([...choices, choice]);
    setReactionTimes([...reactionTimes, reactionTime]);

    if (!isCorrect) {
      HapticsService.error();
      setMistakes([...mistakes, `Expected: ${currentScenario.emotion}, Selected: ${emotion}`]);
    }

    // No correctness feedback in this game
    if (isCorrect) {
      HapticsService.success();
    }

    // Animate bubble pop
    const bubble = bubbles.find(b => b.emotion === emotion);
    if (bubble) {
      Animated.sequence([
        Animated.timing(bubble.animatedValue, {
          toValue: 1.2,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(bubble.animatedValue, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        })
      ]).start();
    }

    const isLastScenario = currentScenarioIndex >= scenarios.length - 1;
    
    setTimeout(() => {
      if (gameFinished) return;
      
      setSelectedEmotion(null);
      
      if (isLastScenario) {
        finishGame();
      } else {
        setCurrentScenarioIndex(currentScenarioIndex + 1);
        setGameStartTime(Date.now());
      }
    }, 800);
  };

  const finishGame = () => {
    if (gameFinished || isFinishingRef.current) return;
    
    isFinishingRef.current = true;
    setGameFinished(true);
    
    const completionScore = scenarios.length; // score represents completion, not correctness
    const finalData = {
      choices,
      score: completionScore,
      totalScenarios: scenarios.length,
      completed: true
    };

    try {
      onComplete(completionScore, finalData);
    } catch (error) {
      console.error('Error calling onComplete:', error);
    }
  };

  // Show loading state while game is initializing
  if (loading || scenarios.length === 0) {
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
        <View style={styles.scoreContainer}>
          <Text style={styles.timeText}>Time: {timeLeft}s</Text>
        </View>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>{currentScenarioIndex + 1} / {scenarios.length}</Text>
        </View>
      </View>

      {/* Scenario */}
      <View style={styles.scenarioContainer}>
        <Text style={styles.scenarioText}>{currentScenario?.trigger}</Text>
        <Text style={styles.instructionText}>Tap the emotion bubble that best fits this situation:</Text>
      </View>

      {/* Game Area */}
      <View style={styles.gameArea}>
        <View style={styles.bubblesContainer}>
        {bubbles.map((bubble) => {
          const emotionData = emotions.find(e => e.name === bubble.emotion);
          const IconComponent = emotionData?.icon || Heart;
          
          return (
            <Animated.View
              key={bubble.id}
              style={[
                styles.bubble,
                styles.gridBubble,
                {
                  width: bubble.size,
                  height: bubble.size,
                  backgroundColor: bubble.color,
                  transform: [{ scale: bubble.animatedValue }],
                },
              ]}
            >
              <TouchableOpacity
                style={styles.bubbleContent}
                onPress={() => handleBubblePress(bubble.emotion)}
                disabled={selectedEmotion !== null}
              >
                <IconComponent size={bubble.size * 0.4} color="#fff" />
                <Text style={[styles.bubbleText, { fontSize: bubble.size * 0.2 }]}>
                  {bubble.emotion}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          );
        })}
        </View>
      </View>

      {/* No correctness feedback shown by design */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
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
    color: '#fecaca',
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
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
  },
  instructionText: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
  },
  buttonContainer: {
    padding: 20,
  },
  startButton: {
    backgroundColor: '#ef4444',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  quitButton: {
    backgroundColor: '#f1f5f9',
    paddingVertical: 12,
    borderRadius: 12,
  },
  quitButtonText: {
    color: '#64748b',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  disabledButton: {
    opacity: 0.6,
  },
  gameContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  gameHeader: {
    backgroundColor: colors.background.card,
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  timeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.semantic.error,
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
    backgroundColor: colors.semantic.error,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.text.secondary,
  },
  loadingSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
  scenarioContainer: {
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
  scenarioText: {
    fontSize: 18,
    color: '#1e293b',
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 12,
    fontWeight: '600',
  },
  gameArea: {
    flex: 1,
    position: 'relative',
    paddingBottom: 120,
  },
  bubblesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    rowGap: 16,
    columnGap: 12,
  },
  bubble: {
    borderRadius: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  gridBubble: {
    margin: 8,
  },
  bubbleContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bubbleText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 4,
  },
  feedbackContainer: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  feedbackText: {
    fontSize: 16,
    color: '#1e293b',
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '600',
  },
});
