// Reality Detective Game - Evidence Examination with AI
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Target, Search, Scale, CheckCircle, XCircle } from 'lucide-react-native';
import { aiService } from '@/services/aiService';
import { useAuth } from '@/contexts/AuthContext';
import { colors } from '@/constants/designSystem';

interface RealityDetectiveGameProps {
  onComplete: (score: number, data: any) => void;
  onQuit: () => void;
  gameData: any;
  setGameData: (data: any) => void;
}

interface EvidenceExercise {
  id: number;
  thought: string;
  category: string;
  correctEvidence: string[];
  distractors: string[];
  explanation: string;
}

export default function RealityDetectiveGame({ onComplete, onQuit, gameData, setGameData }: RealityDetectiveGameProps) {
  const { user } = useAuth();
  const formatTime = (t: number) => {
    const minutes = Math.floor(t / 60);
    const seconds = t % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);
  const [selectedEvidence, setSelectedEvidence] = useState<string[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [choices, setChoices] = useState<any[]>([]);
  const [exercises, setExercises] = useState<EvidenceExercise[]>([]);
  const [loading, setLoading] = useState(false);
  const [difficulty, setDifficulty] = useState('medium');
  const [shuffledEvidence, setShuffledEvidence] = useState<string[]>([]);
  const [gameStartTime, setGameStartTime] = useState<number>(0);
  const isFinishingRef = useRef(false);
  const scrollRef = useRef<ScrollView | null>(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  const currentExercise = exercises[currentExerciseIndex];
  const progress = exercises.length > 0 ? ((currentExerciseIndex + 1) / exercises.length) * 100 : 0;

  // Auto-start game on mount
  useEffect(() => {
    if (exercises.length === 0) {
      startGame();
    }
  }, []);

  // Safety mechanism: Auto-finish game if all questions are answered
  useEffect(() => {
    if (exercises.length > 0 && choices.length >= exercises.length && !gameFinished) {
      setTimeout(() => {
        if (!gameFinished) {
          finishGame();
        }
      }, 100);
    }
  }, [choices.length, exercises.length, gameFinished]);

  // Stopwatch (count-up timer)
  useEffect(() => {
    if (gameFinished || exercises.length === 0) return;
    const timer = setTimeout(() => setElapsedTime(elapsedTime + 1), 1000);
    return () => clearTimeout(timer);
  }, [elapsedTime, gameFinished, exercises.length]);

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
        'reality-detective',
        user?.uid || 'anonymous',
        userDifficulty,
        choices.length > 0 ? choices : undefined
      );
      
      if (result.success) {
        const shuffledExercises = result.content.sort(() => Math.random() - 0.5);
        setExercises(shuffledExercises);
        setGameFinished(false);
        setElapsedTime(0);
        setCurrentExerciseIndex(0);
        setScore(0);
        setSelectedEvidence([]);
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

  // Create a stable, per-question shuffle of evidence options when the question changes
  useEffect(() => {
    if (!currentExercise) {
      setShuffledEvidence([]);
      return;
    }
    const combined = [
      ...currentExercise.correctEvidence,
      ...currentExercise.distractors,
    ];
    // Shuffle once per exercise change
    const once = combined
      .map(item => ({ item, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ item }) => item);
    setShuffledEvidence(once);
  }, [currentExerciseIndex, exercises.length]);

  const handleEvidenceSelect = (evidence: string) => {
    if (selectedEvidence.includes(evidence)) {
      setSelectedEvidence(selectedEvidence.filter(e => e !== evidence));
    } else {
      setSelectedEvidence([...selectedEvidence, evidence]);
    }
  };

  const submitEvidence = async () => {
    if (selectedEvidence.length === 0) {
      Alert.alert('Need a clue', "Let's choose at least one piece of evidence together.");
      return;
    }

    const reactionTime = Date.now() - gameStartTime;
    const correctCount = selectedEvidence.filter(e => 
      currentExercise.correctEvidence.includes(e)
    ).length;
    const totalCorrect = currentExercise.correctEvidence.length;
    const isCorrect = correctCount === totalCorrect && selectedEvidence.length === totalCorrect;
    
    const baseScore = isCorrect ? 15 : Math.max(0, Math.round((correctCount / totalCorrect) * 10));
    setScore(score + baseScore);

    const choice = {
      exerciseId: currentExercise.id,
      thought: currentExercise.thought,
      selectedEvidence,
      correctEvidence: currentExercise.correctEvidence,
      isCorrect,
      reactionTime,
      timestamp: new Date(),
      score: baseScore
    };

    setChoices([...choices, choice]);

    setShowFeedback(true);
    setFeedbackLoading(true);
    try {
      const aiAssessment = await aiService.assessGameResponse(
        'reality-detective',
        {
          selectedEvidence,
          reactionTime,
          selectedCount: selectedEvidence.length,
          isGrounded: isCorrect
        },
        currentExercise
      );
      setFeedback(aiAssessment.feedback);
    } catch (error) {
      setFeedback(currentExercise.explanation);
    } finally {
      setFeedbackLoading(false);
    }
  };

  const goToNext = () => {
    const isLastQuestion = currentExerciseIndex >= exercises.length - 1;
    if (gameFinished) return;
    if (isLastQuestion) {
      finishGame();
      return;
    }
    // Scroll back to the top for next exercise
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    setShowFeedback(false);
    setSelectedEvidence([]);
    setCurrentExerciseIndex(currentExerciseIndex + 1);
    setGameStartTime(Date.now());
  };

  const finishGame = async () => {
    if (gameFinished || isFinishingRef.current) return;
    
    isFinishingRef.current = true;
    setGameFinished(true);
    
    const finalData = {
      choices,
      score,
      totalExercises: exercises.length,
      completed: true
    };

    try {
      onComplete(score, finalData);
    } catch (error) {
      console.error('Error calling onComplete:', error);
    }
  };

  // Show loading state while game is initializing
  if (loading || exercises.length === 0) {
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

  const allEvidence = shuffledEvidence;

  return (
    <View style={styles.gameContainer}>
      {/* Header */}
      <View style={styles.gameHeader}>
        <View style={styles.topRow}>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>Clarity: {score}</Text>
          </View>
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>Investigation time: {formatTime(elapsedTime)}</Text>
            <Text style={styles.difficultyText}>Rhythm: {difficulty}</Text>
          </View>
        </View>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>{currentExerciseIndex + 1} / {exercises.length}</Text>
        </View>
      </View>

      {/* Game Area */}
      <ScrollView
        ref={ref => (scrollRef.current = ref)}
        style={styles.gameArea}
        contentContainerStyle={styles.gameAreaContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.thoughtCard}>
          <Text style={styles.thoughtLabel}>Investigate this thought:</Text>
          <Text style={styles.thoughtText}>"{currentExercise.thought}"</Text>
          <Text style={styles.categoryText}>Thinking Theme: {currentExercise.category}</Text>
        </View>

        {!showFeedback ? (
          <View>
            <Text style={styles.instructionText}>Select the evidence that feels grounding or balancing for this thought:</Text>
            
            <View style={styles.evidenceContainer}>
              {allEvidence.map((evidence, index) => {
                const isSelected = selectedEvidence.includes(evidence);
                return (
                  <Animated.View
                    key={index}
                    style={{
                      opacity: showFeedback && !isSelected ? 0.5 : 1
                    }}
                  >
                    <TouchableOpacity
                      style={[
                        styles.evidenceCard,
                        isSelected && styles.evidenceCardSelected
                      ]}
                      onPress={() => handleEvidenceSelect(evidence)}
                      disabled={showFeedback}
                    >
                      {isSelected ? (
                        <CheckCircle size={20} color={colors.secondary.softTeal} style={{ marginRight: 8 }} />
                      ) : (
                        <Search size={20} color={colors.text.secondary} style={{ marginRight: 8 }} />
                      )}
                      <Text style={[styles.evidenceText, isSelected && styles.evidenceTextSelected]}>
                        {evidence}
                      </Text>
                    </TouchableOpacity>
                  </Animated.View>
                );
              })}
            </View>

            <TouchableOpacity
              style={[
                styles.submitButton,
                (selectedEvidence.length === 0 || feedbackLoading) && styles.submitButtonDisabled
              ]}
              onPress={submitEvidence}
              disabled={selectedEvidence.length === 0 || feedbackLoading}
            >
              <Text style={styles.submitButtonText}>Share Evidence</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.feedbackContainer}>
            {feedbackLoading ? (
              <ActivityIndicator size="small" color={colors.primary.pastelPurple} style={{ marginBottom: 12 }} />
            ) : (
              <Text style={styles.feedbackText}>{feedback}</Text>
            )}
            <View style={styles.evidenceInfo}>
              <Text style={styles.infoTitle}>Grounding Evidence:</Text>
              {currentExercise.correctEvidence.map((evidence, index) => (
                <Text key={index} style={styles.infoText}>• {evidence}</Text>
              ))}
            </View>
            <TouchableOpacity
              style={styles.submitButton}
              onPress={goToNext}
              disabled={feedbackLoading}
            >
              <Text style={styles.submitButtonText}>
                {currentExerciseIndex >= exercises.length - 1 ? 'See Results' : 'Next'}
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
    backgroundColor: colors.secondary.softTeal,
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
    paddingBottom: 96, // ensure submit button isn't hidden at the bottom
  },
  thoughtCard: {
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
  thoughtLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.secondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  thoughtText: {
    fontSize: 18,
    color: colors.text.primary,
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 12,
    fontStyle: 'italic',
  },
  categoryText: {
    fontSize: 14,
    color: colors.secondary.softTeal,
    fontWeight: '600',
    textAlign: 'center',
  },
  instructionText: {
    fontSize: 16,
    color: colors.text.primary,
    marginBottom: 20,
    fontWeight: '500',
  },
  evidenceContainer: {
    marginBottom: 20,
  },
  evidenceCard: {
    backgroundColor: colors.background.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: colors.border.light,
    flexDirection: 'row',
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  evidenceCardSelected: {
    borderColor: colors.secondary.softTeal,
    backgroundColor: '#e0f7fa',
    shadowColor: colors.secondary.softTeal,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    transform: [{ scale: 1.02 }],
  },
  evidenceText: {
    fontSize: 16,
    color: colors.text.primary,
    lineHeight: 22,
    flex: 1,
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  evidenceTextSelected: {
    fontWeight: '600',
    color: colors.secondary.softTeal,
  },
  submitButton: {
    backgroundColor: colors.secondary.softTeal,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: colors.text.inverse,
    fontSize: 18,
    fontWeight: '600',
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
  evidenceInfo: {
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: colors.text.secondary,
    lineHeight: 20,
    marginLeft: 8,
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
