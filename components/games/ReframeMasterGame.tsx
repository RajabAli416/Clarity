// Reframe Master Game - Cognitive Reframing with AI
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Lightbulb, RefreshCw, Brain, CheckCircle, XCircle } from 'lucide-react-native';
import { aiService } from '@/services/aiService';
import { useAuth } from '@/contexts/AuthContext';
import { colors } from '@/constants/designSystem';
import { HapticsService } from '@/services/haptics';

interface ReframeMasterGameProps {
  onComplete: (score: number, data: any) => void;
  onQuit: () => void;
  gameData: any;
  setGameData: (data: any) => void;
}

interface ThoughtExercise {
  id: number;
  negativeThought: string;
  difficulty: string;
  category: string;
  hints: string;
}

interface Assessment {
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  cognitive_insights: string[];
}

export default function ReframeMasterGame({ onComplete, onQuit, gameData, setGameData }: ReframeMasterGameProps) {
  const { user } = useAuth();
  const formatTime = (t: number) => {
    const minutes = Math.floor(t / 60);
    const seconds = t % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };
  const [gameFinished, setGameFinished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [exercises, setExercises] = useState<ThoughtExercise[]>([]);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [userReframe, setUserReframe] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [responses, setResponses] = useState<any[]>([]);
  const [currentAssessment, setCurrentAssessment] = useState<Assessment | null>(null);
  const [showAssessment, setShowAssessment] = useState(false);
  const isFinishingRef = useRef(false);

  const currentExercise = exercises[currentExerciseIndex];
  const progress = exercises.length > 0 ? ((currentExerciseIndex + 1) / exercises.length) * 100 : 0;

  // Auto-start game on mount
  useEffect(() => {
    if (exercises.length === 0) {
      startGame();
    }
  }, []);

  // Safety mechanism: Auto-finish game if all exercises are completed
  useEffect(() => {
    if (exercises.length > 0 && responses.length >= exercises.length && !gameFinished) {
      setTimeout(() => {
        if (!gameFinished) {
          finishGame();
        }
      }, 100);
    }
  }, [responses.length, exercises.length, gameFinished]);

  // Stopwatch
  useEffect(() => {
    if (gameFinished || exercises.length === 0) return;
    const timer = setTimeout(() => setElapsedTime(elapsedTime + 1), 1000);
    return () => clearTimeout(timer);
  }, [elapsedTime, gameFinished, exercises.length]);

  const determineDifficulty = () => {
    if (responses.length === 0) return 'medium';
    
    const recentResponses = responses.slice(-5);
    const avgScore = recentResponses.reduce((sum, r) => sum + (r.score || 0), 0) / recentResponses.length;
    
    if (avgScore >= 80) return 'hard';
    if (avgScore >= 60) return 'medium';
    return 'easy';
  };

  const startGame = async () => {
    setLoading(true);
    try {
      const userDifficulty = determineDifficulty();
      
      const result = await aiService.generateGameContent(
        'thought-reframer',
        user?.uid || 'anonymous',
        userDifficulty,
        responses.length > 0 ? responses : undefined
      );
      
      if (result.success) {
        const shuffledExercises = result.content.sort(() => Math.random() - 0.5);
        setExercises(shuffledExercises);
        setGameFinished(false);
        setElapsedTime(0);
        setCurrentExerciseIndex(0);
        setScore(0);
        setResponses([]);
        setUserReframe('');
        setShowHint(false);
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

  const submitReframe = async () => {
    if (!userReframe.trim()) {
      Alert.alert('Please enter a reframed thought', 'Try to transform the negative thought into a more balanced one.');
      return;
    }

    HapticsService.impactMedium();
    setLoading(true);
    try {
      const assessment = await aiService.assessGameResponse(
        'thought-reframer',
        { reframedThought: userReframe },
        currentExercise
      );

      if (assessment.success) {
        const response = {
          exerciseId: currentExercise.id,
          negativeThought: currentExercise.negativeThought,
          userReframe: userReframe,
          assessment: assessment.assessment,
          score: assessment.score,
          timestamp: new Date()
        };

        setResponses([...responses, response]);
        setCurrentAssessment(assessment.assessment);
        setScore(score + assessment.score);
        setShowAssessment(true);
        HapticsService.success();
      }
    } catch (error) {
      console.error('Error assessing response:', error);
      Alert.alert('Error', 'Failed to assess your response. Please try again.');
      HapticsService.error();
    } finally {
      setLoading(false);
    }
  };

  const goToNext = () => {
    const isLastExercise = currentExerciseIndex >= exercises.length - 1;
    if (gameFinished) return;
    if (isLastExercise) {
      finishGame();
      return;
    }
    setShowAssessment(false);
    setCurrentAssessment(null);
    setUserReframe('');
    setShowHint(false);
    setCurrentExerciseIndex(currentExerciseIndex + 1);
  };

  const finishGame = () => {
    if (gameFinished || isFinishingRef.current) return;
    
    isFinishingRef.current = true;
    setGameFinished(true);
    
    const finalData = {
      responses,
      totalExercises: exercises.length,
      averageScore: responses.length > 0 ? responses.reduce((sum, r) => sum + r.score, 0) / responses.length : 0,
      totalScore: score,
      timeSpent: elapsedTime,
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


  return (
    <View style={styles.gameContainer}>
      {/* Header */}
      <View style={styles.gameHeader}>
        <View style={styles.topRow}>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>Clarity: {score}</Text>
          </View>
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>Breath time: {formatTime(elapsedTime)}</Text>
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
      <ScrollView style={styles.gameArea} contentContainerStyle={styles.gameAreaContent} showsVerticalScrollIndicator={false}>
        <View style={styles.exerciseCard}>
          <Text style={styles.categoryText}>Thinking Theme: {currentExercise?.category}</Text>
          <Text style={styles.negativeThoughtText}>
            "{currentExercise?.negativeThought}"
          </Text>
          
          <TouchableOpacity 
            style={styles.hintButton}
            onPress={() => setShowHint(!showHint)}
          >
            <Lightbulb size={20} color="#f59e0b" />
            <Text style={styles.hintButtonText}>
              {showHint ? 'Hide Hint' : 'Show Hint'}
            </Text>
          </TouchableOpacity>
          
          {showHint && (
            <View style={styles.hintContainer}>
              <Text style={styles.hintText}>{currentExercise?.hints}</Text>
            </View>
          )}
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Offer a gentle reframe:</Text>
          <TextInput
            style={styles.textInput}
            value={userReframe}
            onChangeText={setUserReframe}
            placeholder="Write a softer, balanced version of this thought..."
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {showAssessment && currentAssessment && (
          <View style={styles.assessmentContainer}>
            <Text style={styles.assessmentTitle}>AI Reflection</Text>
            <Text style={styles.assessmentScore}>Clarity pulse: {currentAssessment.score}/100</Text>
            <Text style={styles.assessmentFeedback}>{currentAssessment.feedback}</Text>
            
            <View style={styles.assessmentDetails}>
              <Text style={styles.assessmentSubtitle}>Strengths:</Text>
              {currentAssessment.strengths.map((strength, index) => (
                <Text key={index} style={styles.assessmentItem}>• {strength}</Text>
              ))}
              
              <Text style={styles.assessmentSubtitle}>Areas to improve:</Text>
              {currentAssessment.improvements.map((improvement, index) => (
                <Text key={index} style={styles.assessmentItem}>• {improvement}</Text>
              ))}
            </View>
            <TouchableOpacity
              style={styles.submitButton}
              onPress={goToNext}
            >
              <Text style={styles.submitButtonText}>
                {currentExerciseIndex >= exercises.length - 1 ? 'See My Reflection' : 'Next Thought'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {!showAssessment && (
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[styles.submitButton, loading && styles.disabledButton]}
              onPress={submitReframe}
              disabled={loading || !userReframe.trim()}
            >
              <Text style={styles.submitButtonText}>
                {loading ? 'Assessing...' : 'Share Reframe'}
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
    backgroundColor: colors.semantic.warning,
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
  exerciseCard: {
    backgroundColor: colors.background.card,
    padding: 24,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.semantic.warning,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  negativeThoughtText: {
    fontSize: 18,
    color: colors.text.primary,
    lineHeight: 26,
    marginBottom: 16,
    fontStyle: 'italic',
  },
  hintButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 12,
  },
  hintButtonText: {
    color: colors.semantic.warning,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
  },
  hintContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#fff3cd',
    borderRadius: 8,
  },
  hintText: {
    color: '#92400e',
    fontSize: 14,
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 12,
  },
  textInput: {
    backgroundColor: colors.background.card,
    borderWidth: 2,
    borderColor: colors.border.light,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: colors.text.primary,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  assessmentContainer: {
    backgroundColor: '#f0f9ff',
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  assessmentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  assessmentScore: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3b82f6',
    marginBottom: 12,
  },
  assessmentFeedback: {
    fontSize: 16,
    color: '#1e293b',
    lineHeight: 24,
    marginBottom: 16,
  },
  assessmentDetails: {
    marginTop: 8,
  },
  assessmentSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginTop: 12,
    marginBottom: 6,
  },
  assessmentItem: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginLeft: 8,
  },
  submitButton: {
    backgroundColor: colors.semantic.warning,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  submitButtonText: {
    color: colors.text.inverse,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  assessmentContainer: {
    backgroundColor: '#f0f9ff',
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: colors.secondary.calmBlue,
  },
  assessmentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: 8,
  },
  assessmentScore: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.secondary.calmBlue,
    marginBottom: 12,
  },
  assessmentFeedback: {
    fontSize: 16,
    color: colors.text.primary,
    lineHeight: 24,
    marginBottom: 16,
  },
  assessmentDetails: {
    marginTop: 8,
  },
  assessmentSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginTop: 12,
    marginBottom: 6,
  },
  assessmentItem: {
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
