// Mindful Garden Game - Mindfulness
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Flower, Leaf, Sun, Droplets, Wind, Heart } from 'lucide-react-native';
import { colors } from '@/constants/designSystem';
import { HapticsService } from '@/services/haptics';

const { width } = Dimensions.get('window');

interface MindfulGardenGameProps {
  onComplete: (score: number, data: any) => void;
  onQuit: () => void;
  gameData: any;
  setGameData: (data: any) => void;
}

interface Plant {
  id: number;
  type: 'flower' | 'leaf' | 'tree';
  x: number;
  y: number;
  size: number;
  color: string;
  growth: number;
  animatedValue: Animated.Value;
}

const breathingExercises = [
  {
    id: 1,
    name: "4-7-8 Breathing",
    description: "Inhale for 4, hold for 7, exhale for 8",
    duration: 60,
    pattern: [4, 7, 8]
  },
  {
    id: 2,
    name: "Box Breathing",
    description: "Inhale, hold, exhale, hold - each for 4 counts",
    duration: 60,
    pattern: [4, 4, 4, 4]
  },
  {
    id: 3,
    name: "Deep Breathing",
    description: "Slow, deep breaths in and out",
    duration: 45,
    pattern: [6, 0, 6]
  }
];

export default function MindfulGardenGame({ onComplete, onQuit, gameData, setGameData }: MindfulGardenGameProps) {
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);
  const [exerciseActive, setExerciseActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale' | 'pause'>('inhale');
  const [breathCount, setBreathCount] = useState(0);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [gardenScore, setGardenScore] = useState(0);
  const [completedExercises, setCompletedExercises] = useState<any[]>([]);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const isFinishingRef = useRef(false);
  const [gardenSize, setGardenSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  const currentExercise = breathingExercises[currentExerciseIndex];
  const progress = ((currentExerciseIndex + 1) / breathingExercises.length) * 100;

  // Auto-start game on mount
  useEffect(() => {
    startGame();
  }, []);

  const breathAnimation = useRef(new Animated.Value(0)).current;
  const gardenAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (exerciseActive && !gameFinished && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && exerciseActive && !gameFinished) {
      completeExercise();
    }
  }, [timeLeft, exerciseActive, gameFinished]);

  // Keep a single breathing loop per exercise to avoid jitter from overlapping timers
  const phaseIndexRef = useRef(0);
  const phaseTimeoutRef = useRef<any>(null);
  const phases: Array<'inhale' | 'hold' | 'exhale' | 'pause'> = ['inhale', 'hold', 'exhale', 'pause'];
  const [phaseSecondsLeft, setPhaseSecondsLeft] = useState(0);
  const phaseSecondTickerRef = useRef<any>(null);
  const phaseStartTimeRef = useRef<number>(0);
  const phaseSecondsRef = useRef<number>(0);

  // Color animation for subtle hue changes across phases
  const colorAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!exerciseActive) {
      if (phaseTimeoutRef.current) {
        clearTimeout(phaseTimeoutRef.current);
        phaseTimeoutRef.current = null;
      }
      return;
    }
    phaseIndexRef.current = 0;
    runBreathingPattern();
    return () => {
      if (phaseTimeoutRef.current) {
        clearTimeout(phaseTimeoutRef.current);
        phaseTimeoutRef.current = null;
      }
    };
  }, [exerciseActive]);

  const runBreathingPattern = () => {
    if (!exerciseActive) return;
    const pattern = currentExercise.pattern;
    const idx = phaseIndexRef.current % pattern.length;
    const currentPhase = phases[idx];
    const phaseSeconds = Math.max(0, pattern[idx] || 0);
    const phaseDuration = phaseSeconds * 1000;

    setBreathPhase(currentPhase);
    setPhaseSecondsLeft(phaseSeconds);
    phaseSecondsRef.current = phaseSeconds;
    phaseStartTimeRef.current = Date.now();

    // Animate breathing circle smoothly
    Animated.timing(breathAnimation, {
      toValue: currentPhase === 'inhale' ? 1 : currentPhase === 'exhale' ? 0 : 0.5,
      duration: phaseDuration,
      useNativeDriver: true,
    }).start();

    // Animate color (cannot use native driver for colors)
    const target =
      currentPhase === 'inhale' ? 0 :
      currentPhase === 'hold' ? 0.5 :
      currentPhase === 'exhale' ? 1 : 0.5;
    Animated.timing(colorAnimation, {
      toValue: target,
      duration: Math.max(200, phaseDuration),
      useNativeDriver: false,
    }).start();

    // Per-second countdown for current phase with drift correction
    const clearSecondTimer = () => {
      if (phaseSecondTickerRef.current) {
        clearTimeout(phaseSecondTickerRef.current);
        phaseSecondTickerRef.current = null;
      }
    };
    clearSecondTimer();
    const scheduleTick = () => {
      const elapsedMs = Date.now() - phaseStartTimeRef.current;
      const elapsedSeconds = Math.floor(elapsedMs / 1000);
      const remaining = Math.max(0, phaseSecondsRef.current - elapsedSeconds);
      setPhaseSecondsLeft(remaining);
      if (remaining <= 0) {
        clearSecondTimer();
        return;
      }
      const nextIn = 1000 - (elapsedMs % 1000);
      phaseSecondTickerRef.current = setTimeout(scheduleTick, nextIn);
    };
    if (phaseSeconds > 0) {
      phaseSecondTickerRef.current = setTimeout(scheduleTick, 0);
    }

    if (phaseTimeoutRef.current) {
      clearTimeout(phaseTimeoutRef.current);
    }
    phaseTimeoutRef.current = setTimeout(() => {
      if (!exerciseActive) return;
      phaseIndexRef.current = (phaseIndexRef.current + 1) % pattern.length;
      if (phaseIndexRef.current === 0) {
        // Completed a full breath cycle
        setBreathCount(prev => prev + 1);
      }
      runBreathingPattern();
    }, phaseDuration);
  };

  const startGame = () => {
    setGameFinished(false);
    setCurrentExerciseIndex(0);
    setScore(0);
    setGardenScore(0);
    setPlants([]);
    setCompletedExercises([]);
    setReactionTimes([]);
    isFinishingRef.current = false;
    // Wait for user to tap the circle to begin the first exercise
  };

  const startExercise = () => {
    HapticsService.impactLight();
    setExerciseActive(true);
    setTimeLeft(currentExercise.duration);
    setBreathCount(0);
    setBreathPhase('inhale');
  };

  const completeExercise = () => {
    if (gameFinished) return; // Don't proceed if game already finished
    
    setExerciseActive(false);
    const exerciseScore = Math.floor((currentExercise.duration - timeLeft) / 10) * 10;
    const newScore = score + exerciseScore;
    setScore(newScore);

    // Add plants to garden based on performance
    addPlantsToGarden(exerciseScore);

    const exerciseData = {
      exerciseId: currentExercise.id,
      exerciseName: currentExercise.name,
      duration: currentExercise.duration,
      completedTime: currentExercise.duration - timeLeft,
      score: exerciseScore,
      breathCount,
      timestamp: new Date()
    };

    setCompletedExercises([...completedExercises, exerciseData]);

    if (currentExerciseIndex < breathingExercises.length - 1) {
      setTimeout(() => {
        if (gameFinished) return; // Don't proceed if game already finished
        setCurrentExerciseIndex(currentExerciseIndex + 1);
        startExercise();
      }, 2000);
    } else {
      finishGame();
    }
  };

  const addPlantsToGarden = (exerciseScore: number) => {
    const plantCount = Math.floor(exerciseScore / 20);
    const newPlants: Plant[] = [];

    for (let i = 0; i < plantCount; i++) {
      const plantTypes = ['flower', 'leaf', 'tree'] as const;
      const colors = ['#fbbf24', '#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'];
      
      const safeWidth = Math.max(0, gardenSize.width - 60);
      const safeHeight = Math.max(0, gardenSize.height - 60);
      const posX = (safeWidth > 0 ? Math.random() * safeWidth : Math.random() * (width - 100)) + 20;
      const posY = (safeHeight > 0 ? Math.random() * safeHeight : Math.random() * 200) + 20;

      newPlants.push({
        id: Date.now() + i,
        type: plantTypes[Math.floor(Math.random() * plantTypes.length)],
        x: posX,
        y: posY,
        size: Math.random() * 20 + 30,
        color: colors[Math.floor(Math.random() * colors.length)],
        growth: 0,
        animatedValue: new Animated.Value(0)
      });
    }

    setPlants([...plants, ...newPlants]);
    setGardenScore(gardenScore + plantCount * 10);

    // Animate plants growing
    newPlants.forEach((plant, index) => {
      setTimeout(() => {
        Animated.spring(plant.animatedValue, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }).start();
      }, index * 200);
    });
  };

  const finishGame = () => {
    if (gameFinished || isFinishingRef.current) return;
    
    isFinishingRef.current = true;
    setGameFinished(true);
    
    const finalData = {
      completedExercises,
      totalExercises: breathingExercises.length,
      totalScore: score + gardenScore,
      gardenPlants: plants.length,
      completed: true
    };

    try {
      onComplete(score + gardenScore, finalData);
    } catch (error) {
      console.error('Error calling onComplete:', error);
    }
  };

  const getBreathingInstruction = () => {
    switch (breathPhase) {
      case 'inhale':
        return 'Inhale';
      case 'hold':
        return 'Hold';
      case 'exhale':
        return 'Exhale';
      case 'pause':
        return 'Pause';
      default:
        return 'Ready';
    }
  };

  const getPlantIcon = (type: string) => {
    switch (type) {
      case 'flower':
        return Flower;
      case 'leaf':
        return Leaf;
      case 'tree':
        return Sun;
      default:
        return Flower;
    }
  };


  return (
    <View style={styles.gameContainer}>
      {/* Header */}
      <View style={styles.gameHeader}>
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreText}>Calm clarity: {score + gardenScore}</Text>
        </View>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>{currentExerciseIndex + 1} / {breathingExercises.length}</Text>
        </View>
      </View>

      {/* Exercise Info */}
      <View style={styles.exerciseContainer}>
        <Text style={styles.exerciseName}>{currentExercise.name}</Text>
        <Text style={styles.exerciseDescription}>{currentExercise.description}</Text>
      </View>

      {/* Breathing Circle */}
      <View style={styles.breathingContainer}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={!exerciseActive ? startExercise : undefined}
          disabled={exerciseActive}
        >
          <Animated.View
            style={[
              styles.breathingCircleWrapper,
              {
                transform: exerciseActive
                  ? [
                      {
                        scale: breathAnimation.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.88, 1.12],
                        }),
                      },
                    ]
                  : [{ scale: 1 }],
              },
            ]}
          >
            <Animated.View
              style={[
                styles.breathingCircleInner,
                {
                  backgroundColor: colorAnimation.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [colors.secondary.softTeal, colors.primary.pastelPurple, colors.secondary.calmBlue],
                  }),
                },
              ]}
            />
          </Animated.View>
        </TouchableOpacity>
        <View style={styles.instructionOverlay} pointerEvents="none">
          <Text style={styles.breathingInstruction}>
            {exerciseActive ? getBreathingInstruction() : 'Start'}
          </Text>
        </View>
      </View>

      {/* Garden */}
      <View style={styles.gardenContainer}>
        <Text style={styles.gardenTitle}>Your Mindful Garden</Text>
        <Text style={styles.gardenScore}>Plants: {plants.length}</Text>
        
        <View
          style={styles.gardenArea}
          onLayout={(e) => {
            const { width: gw, height: gh } = e.nativeEvent.layout;
            setGardenSize({ width: gw, height: gh });
          }}
        >
          {plants.map((plant) => {
            const IconComponent = getPlantIcon(plant.type);
            return (
              <Animated.View
                key={plant.id}
                style={[
                  styles.plant,
                  {
                    left: plant.x,
                    top: plant.y,
                    width: plant.size,
                    height: plant.size,
                    transform: [
                      {
                        scale: plant.animatedValue
                      }
                    ]
                  }
                ]}
              >
                <IconComponent size={plant.size * 0.6} color={plant.color} />
              </Animated.View>
            );
          })}
        </View>
      </View>

      {/* Controls removed - circle acts as the Start button */}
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
    color: '#a5f3fc',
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
    backgroundColor: '#06b6d4',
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
    color: colors.secondary.softTeal,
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
  exerciseContainer: {
    backgroundColor: colors.background.card,
    margin: 20,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  exerciseName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: 8,
  },
  exerciseDescription: {
    fontSize: 16,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  breathingContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  breathingCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  breathingCircleWrapper: {
    width: 200,
    height: 200,
    borderRadius: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  breathingCircleInner: {
    width: '100%',
    height: '100%',
    borderRadius: 100,
  },
  instructionOverlay: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breathingInstruction: {
    fontSize: 18,
    color: colors.text.inverse,
    fontWeight: '600',
    textAlign: 'center',
  },
  gardenContainer: {
    flex: 1,
    backgroundColor: colors.background.card,
    margin: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  gardenTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: 8,
  },
  gardenScore: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: 16,
  },
  gardenArea: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    overflow: 'hidden',
  },
  plant: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlsContainer: {
    padding: 20,
  },
  startExerciseButton: {
    backgroundColor: colors.secondary.softTeal,
    paddingVertical: 16,
    borderRadius: 12,
  },
  startExerciseButtonText: {
    color: colors.text.inverse,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
});
