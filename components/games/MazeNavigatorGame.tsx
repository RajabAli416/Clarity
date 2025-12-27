// Maze Navigator Game - Problem Solving with AI
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Compass, MapPin, Route, CheckCircle, ArrowRight } from 'lucide-react-native';
import { aiService } from '@/services/aiService';
import { useAuth } from '@/contexts/AuthContext';
import { colors } from '@/constants/designSystem';
import { HapticsService } from '@/services/haptics';

interface MazeNavigatorGameProps {
  onComplete: (score: number, data: any) => void;
  onQuit: () => void;
  gameData: any;
  setGameData: (data: any) => void;
}

interface ProblemScenario {
  id: number;
  situation: string;
  obstacle: string;
  options: string[];
  bestSolution: string;
  explanation: string;
  category: string;
}

export default function MazeNavigatorGame({ onComplete, onQuit, gameData, setGameData }: MazeNavigatorGameProps) {
  const { user } = useAuth();
  const formatTime = (t: number) => {
    const minutes = Math.floor(t / 60);
    const seconds = t % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);
  const [selectedSolution, setSelectedSolution] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [choices, setChoices] = useState<any[]>([]);
  const [scenarios, setScenarios] = useState<ProblemScenario[]>([]);
  const [loading, setLoading] = useState(false);
  const [difficulty, setDifficulty] = useState('medium');
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [gameStartTime, setGameStartTime] = useState<number>(0);
  const isFinishingRef = useRef(false);
  const scrollRef = useRef<ScrollView | null>(null);
  const [choiceProcessing, setChoiceProcessing] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  const currentScenario = scenarios[currentScenarioIndex];
  const progress = scenarios.length > 0 ? ((currentScenarioIndex + 1) / scenarios.length) * 100 : 0;

  // Auto-start game on mount
  useEffect(() => {
    if (scenarios.length === 0) {
      startGame();
    }
  }, []);

  // Safety mechanism: Auto-finish game if all questions are answered
  useEffect(() => {
    if (scenarios.length > 0 && choices.length >= scenarios.length && !gameFinished) {
      setTimeout(() => {
        if (!gameFinished) {
          finishGame();
        }
      }, 100);
    }
  }, [choices.length, scenarios.length, gameFinished]);

  // Stopwatch
  useEffect(() => {
    if (gameFinished || scenarios.length === 0) return;
    const timer = setTimeout(() => setElapsedTime(elapsedTime + 1), 1000);
    return () => clearTimeout(timer);
  }, [elapsedTime, gameFinished, scenarios.length]);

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
        'maze-navigator',
        user?.uid || 'anonymous',
        userDifficulty,
        choices.length > 0 ? choices : undefined
      );
      
      if (result.success) {
        const shuffledScenarios = result.content.sort(() => Math.random() - 0.5);
        setScenarios(shuffledScenarios);
        setGameFinished(false);
        setElapsedTime(0);
        setCurrentScenarioIndex(0);
        setScore(0);
        setChoices([]);
        setStreak(0);
        setMaxStreak(0);
        setGameStartTime(Date.now());
        setDifficulty(userDifficulty);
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

  const handleSolutionSelect = async (solution: string) => {
    if (selectedSolution || gameFinished || !currentScenario || choiceProcessing) return;

    setChoiceProcessing(true);
    HapticsService.impactMedium();
    const reactionTime = Date.now() - gameStartTime;
    setSelectedSolution(solution);
    
    const isCorrect = solution === currentScenario.bestSolution;
    const baseScore = isCorrect ? 12 : 0;
    const streakBonus = isCorrect ? Math.min(streak * 2, 15) : 0;
    const timeBonus = isCorrect && reactionTime < 5000 ? 3 : 0;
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

    const choice = {
      scenarioId: currentScenario.id,
      situation: currentScenario.situation,
      selectedSolution: solution,
      correctSolution: currentScenario.bestSolution,
      isCorrect,
      reactionTime,
      timestamp: new Date(),
      category: currentScenario.category,
      score: totalScore,
      streak: isCorrect ? streak + 1 : 0
    };

    setChoices([...choices, choice]);

    setFeedbackLoading(true);
    try {
      const aiAssessment = await aiService.assessGameResponse(
        'maze-navigator',
        {
          selectedSolution: solution,
          reactionTime,
          obstacle: currentScenario.obstacle,
          optionsTried: currentScenario.options,
          isAligned: isCorrect
        },
        currentScenario
      );
      setFeedback(aiAssessment.feedback);
    } catch (error) {
      setFeedback(currentScenario.explanation);
    } finally {
      setFeedbackLoading(false);
      setShowFeedback(true);
      setChoiceProcessing(false);
    }
  };

  const goToNext = () => {
    const isLastQuestion = currentScenarioIndex >= scenarios.length - 1;
    if (gameFinished) return;
    if (isLastQuestion) {
      finishGame();
      return;
    }
    // Scroll back to the top for the next scenario
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    setShowFeedback(false);
    setSelectedSolution(null);
    setCurrentScenarioIndex(currentScenarioIndex + 1);
    setGameStartTime(Date.now());
    setFeedback('');
    setFeedbackLoading(false);
  };

  const finishGame = async () => {
    if (gameFinished || isFinishingRef.current) return;
    
    isFinishingRef.current = true;
    setGameFinished(true);
    
    const finalData = {
      choices,
      score,
      totalScenarios: scenarios.length,
      completed: true
    };

    try {
      onComplete(score, finalData);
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
        <View style={styles.topRow}>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>Clarity: {score}</Text>
            <Text style={styles.streakText}>Flow streak: {streak}</Text>
          </View>
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>Journey time: {formatTime(elapsedTime)}</Text>
            <Text style={styles.difficultyText}>Rhythm: {difficulty}</Text>
          </View>
        </View>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>{currentScenarioIndex + 1} / {scenarios.length}</Text>
        </View>
      </View>

      {/* Game Area */}
      <ScrollView
        ref={ref => (scrollRef.current = ref)}
        style={styles.gameArea}
        contentContainerStyle={styles.gameAreaContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.scenarioCard}>
          <Text style={styles.categoryLabel}>Thinking Theme: {currentScenario?.category}</Text>
          <Text style={styles.scenarioTitle}>Situation:</Text>
          <Text style={styles.scenarioText}>{currentScenario?.situation}</Text>
          <View style={styles.obstacleBox}>
            <Text style={styles.obstacleLabel}>Tension Point:</Text>
            <Text style={styles.obstacleText}>{currentScenario?.obstacle}</Text>
          </View>
        </View>

        {!showFeedback ? (
          <View>
            <Text style={styles.instructionText}>Choose the option that feels most regulating:</Text>
            
            <View style={styles.optionsContainer}>
              {currentScenario?.options.map((option, index) => {
                const isSelected = selectedSolution === option;
                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.optionCard,
                      isSelected && styles.optionCardSelected
                    ]}
                    onPress={() => handleSolutionSelect(option)}
                    disabled={selectedSolution !== null}
                  >
                    <View style={styles.optionContent}>
                      <Route size={20} color={isSelected ? colors.primary.pastelPurple : colors.text.secondary} />
                      <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                        {option}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ) : (
          <View style={styles.feedbackContainer}>
            {feedbackLoading ? (
              <ActivityIndicator size="small" color={colors.primary.pastelPurple} style={{ marginBottom: 12 }} />
            ) : (
              <Text style={styles.feedbackText}>{feedback}</Text>
            )}
            <View style={styles.solutionInfo}>
              <Text style={styles.solutionLabel}>Steadiest Step:</Text>
              <Text style={styles.solutionText}>{currentScenario?.bestSolution}</Text>
              <Text style={styles.explanationText}>{currentScenario?.explanation}</Text>
            </View>
            <TouchableOpacity
              style={styles.submitButton}
              onPress={goToNext}
              disabled={feedbackLoading}
              accessibilityLabel={currentScenarioIndex >= scenarios.length - 1 ? 'See overall reflection' : 'Go to next scenario'}
            >
              <Text style={styles.submitButtonText}>
                {currentScenarioIndex >= scenarios.length - 1 ? 'See My Reflection' : 'Next Path'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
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
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  streakText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.semantic.warning,
    marginTop: 2,
  },
  timeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.semantic.error,
  },
  difficultyText: {
    fontSize: 14,
    fontWeight: '600',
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
    backgroundColor: colors.primary.pastelPurple,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  gameArea: {
    flex: 1,
    padding: 20,
  },
  gameAreaContent: {
    paddingBottom: 96,
  },
  scenarioCard: {
    backgroundColor: colors.background.card,
    padding: 24,
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary.pastelPurple,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  scenarioTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 8,
  },
  scenarioText: {
    fontSize: 18,
    color: colors.text.primary,
    lineHeight: 26,
    marginBottom: 16,
  },
  obstacleBox: {
    backgroundColor: '#fff3cd',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: colors.semantic.warning,
  },
  obstacleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.semantic.warning,
    marginBottom: 4,
  },
  obstacleText: {
    fontSize: 16,
    color: colors.text.primary,
    lineHeight: 22,
  },
  instructionText: {
    fontSize: 16,
    color: colors.text.primary,
    marginBottom: 16,
    fontWeight: '500',
  },
  optionsContainer: {
    marginBottom: 20,
  },
  optionCard: {
    backgroundColor: colors.background.card,
    padding: 20,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: colors.border.light,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  optionCardSelected: {
    borderColor: colors.primary.pastelPurple,
    backgroundColor: '#f3e5f5',
    shadowColor: colors.primary.pastelPurple,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    transform: [{ scale: 1.02 }],
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionText: {
    fontSize: 16,
    color: colors.text.primary,
    lineHeight: 22,
    flex: 1,
  },
  optionTextSelected: {
    fontWeight: '600',
    color: colors.primary.pastelPurple,
  },
  feedbackContainer: {
    backgroundColor: colors.background.card,
    padding: 20,
    borderRadius: 16,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  feedbackText: {
    fontSize: 16,
    color: colors.text.primary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 16,
    fontWeight: '600',
  },
  solutionInfo: {
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  solutionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 8,
  },
  solutionText: {
    fontSize: 16,
    color: colors.secondary.softTeal,
    fontWeight: '600',
    marginBottom: 12,
    lineHeight: 22,
  },
  explanationText: {
    fontSize: 14,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  submitButton: {
    backgroundColor: colors.primary.pastelPurple,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  submitButtonText: {
    color: colors.text.inverse,
    fontSize: 18,
    fontWeight: '600',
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
});
