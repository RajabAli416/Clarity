// Dynamic game screen
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Clock, Target, Star, Play, ArrowLeft, Wind, Leaf, TrendingUp, Shuffle, Compass, Lightbulb, Heart, Brain as Brain2 } from 'lucide-react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useUserDataOptimized } from '@/hooks/useUserDataOptimized';
import { GAMES } from '@/constants/games';
import { colors, typography, spacing, borderRadius, shadows } from '@/constants/designSystem';
import { createTextStyle } from '@/utils/styles';
import { GamificationService } from '@/services/gamificationService';
import { DatabaseService } from '@/services/databaseService';

// Game components
import ThoughtSorterGame from '@/components/games/ThoughtSorterGame';
import EmotionBubblesGame from '@/components/games/EmotionBubblesGame';
import MindfulGardenGame from '@/components/games/MindfulGardenGame';
import RealityDetectiveGame from '@/components/games/RealityDetectiveGame';
import MazeNavigatorGame from '@/components/games/MazeNavigatorGame';
import ReframeMasterGame from '@/components/games/ReframeMasterGame';

const gameComponents = {
  1: ThoughtSorterGame,
  2: RealityDetectiveGame,
  3: MazeNavigatorGame,
  4: ReframeMasterGame,
  5: EmotionBubblesGame,
  6: MindfulGardenGame,
};

export default function GameScreen() {
  const { gameId } = useLocalSearchParams();
  const { user: authUser } = useAuth();
  const userId = authUser?.id;
  const { saveGameSession } = useUserDataOptimized(userId);
  
  const [showIntro, setShowIntro] = useState(true);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [gameScore, setGameScore] = useState(0);
  const [gameData, setGameData] = useState<any>(null);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [completionData, setCompletionData] = useState<any>(null);
  const gameStartTimeRef = useRef<Date>(new Date()); // Track when game component mounts (auto-start)

  const gameIdNum = parseInt(gameId as string);
  const game = GAMES.find(g => g.id === gameIdNum);
  const GameComponent = gameComponents[gameIdNum as keyof typeof gameComponents];

  const totalPrompts =
    completionData?.finalData?.totalQuestions ||
    completionData?.finalData?.totalThoughts ||
    completionData?.finalData?.totalExercises ||
    completionData?.finalData?.totalScenarios ||
    0;
  const supportiveCount = completionData?.finalData?.correctAnswers || 0;
  const heavyCount = Math.max(totalPrompts - supportiveCount, 0);
  const positivityPercent =
    totalPrompts > 0 ? Math.round((supportiveCount / totalPrompts) * 100) : 0;

  // Initialize gameData with startTime for auto-start games
  // This MUST be before any conditional returns to maintain hook order
  useEffect(() => {
    if (!gameData) {
      const initialGameData = {
        startTime: gameStartTimeRef.current,
        choices: [],
        reactionTimes: [],
        mistakes: [],
        gameId: gameIdNum
      };
      setGameData(initialGameData);
    }
  }, [gameData, gameIdNum]);

  useEffect(() => {
    if (!game) {
      Alert.alert('Error', 'Game not found', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    }
  }, [game]);

  if (!userId) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Please log in to play games.</Text>
      </View>
    );
  }

  const handleGameStart = () => {
    const startTime = new Date();
    setShowIntro(false);
    setGameStarted(true);
    setGameCompleted(false);
    setGameScore(0);
    setGameData({
      startTime,
      choices: [],
      reactionTimes: [],
      mistakes: [],
      gameId: gameIdNum
    });
  };

  const handleGameComplete = async (score: number, finalData: any) => {
    try {
      setGameCompleted(true);
      setGameScore(score);
      
      const startTime = gameData?.startTime || gameStartTimeRef.current;
      const endTime = new Date();
      const completionTime = endTime.getTime() - startTime.getTime();
      
      // Calculate game metrics
      const totalQuestions = finalData?.totalThoughts || finalData?.totalExercises || finalData?.totalScenarios || 0;
      const correctAnswers = finalData?.choices?.filter((c: any) => c.isCorrect).length || 
                            finalData?.correctAnswers || 0;
      const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
      
      // Determine difficulty based on performance
      let difficulty = 'medium';
      if (accuracy >= 85) difficulty = 'hard';
      else if (accuracy < 60) difficulty = 'easy';
      
      // Check for perfect run (100% accuracy)
      const perfectRun = accuracy === 100 && totalQuestions > 0;
      
      // Calculate XP using gamification service
      const xpEarned = GamificationService.calculateGameXP({
        gameId: gameIdNum,
        accuracy: accuracy / 100, // Convert to 0-1 scale
        completionTime,
        difficulty,
        perfectRun
      });
      
      // Helper function to clean undefined values recursively
      const cleanUndefined = (obj: any): any => {
        if (obj === null || obj === undefined) return null;
        if (typeof obj !== 'object') return obj;
        if (Array.isArray(obj)) return obj.map(cleanUndefined);
        
        const cleaned: any = {};
        for (const [key, value] of Object.entries(obj)) {
          if (value !== undefined) {
            cleaned[key] = cleanUndefined(value);
          }
        }
        return cleaned;
      };
      
      // Prepare comprehensive session data
      const sessionData = {
        gameId: gameIdNum,
        startTime,
        endTime,
        score: score || 0,
        completed: true,
        data: {
          ...cleanUndefined(finalData),
          contentSnapshot: cleanUndefined(gameData?.contentSnapshot ?? finalData?.contentSnapshot ?? null),
          scoringBreakdown: {
            totalQuestions,
            correctAnswers,
            accuracy: Math.round(accuracy),
            difficulty,
            perfectRun,
            completionTimeMs: completionTime,
            xpEarned
          },
          accuracy,
          totalQuestions,
          correctAnswers,
          difficulty,
          perfectRun,
          completionTime,
          xpEarned
        }
      };
      
      // Save game session
      await saveGameSession(sessionData);
      
      // Update user progress with XP
      try {
        const currentProgress = await DatabaseService.getUserProgress(userId || '');
        const currentXP = currentProgress?.totalXP || 0;
        const newTotalXP = currentXP + xpEarned;
        
        // Calculate new level
        const userLevel = GamificationService.calculateLevel(newTotalXP);
        
        // Update progress in database
        await DatabaseService.updateUserProgress(userId || '', {
          totalXP: newTotalXP,
          level: userLevel.level,
          currentXP: userLevel.currentXP,
          nextLevelXP: userLevel.nextLevelXP,
          lastGamePlayed: gameIdNum,
          lastGamePlayedAt: endTime
        });
        
        console.log(`XP earned: ${xpEarned}, Total XP: ${newTotalXP}, Level: ${userLevel.level}`);
      } catch (progressError) {
        console.warn('Failed to update progress:', progressError);
        // Don't block the game completion if progress update fails
      }
      
      // Set completion data and show custom modal
      setCompletionData({
        score,
        finalData: {
          ...finalData,
          accuracy: Math.round(accuracy),
          totalQuestions,
          correctAnswers,
          xpEarned,
          difficulty
        },
        gameTitle: game?.title || 'Game',
        gameDescription: game?.description || ''
      });
      setShowCompletionModal(true);
    } catch (error) {
      console.error('Error in handleGameComplete:', error);
      Alert.alert('Error', 'Failed to complete game');
    }
  };

  const handleGameQuit = () => {
    Alert.alert(
      'Quit Game',
      'Are you sure you want to quit? Your progress will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Quit', style: 'destructive', onPress: () => router.back() }
      ]
    );
  };

  // Get game-specific how-to-play instructions
  const getGameFeatures = () => {
    switch (gameIdNum) {
      case 1: // Thought Sorter
        return [
          { icon: Wind, text: 'Gently sort thoughts into supportive or heavy baskets' },
          { icon: Target, text: 'Pause with each thought and notice how it feels' },
          { icon: TrendingUp, text: "I'll reflect your clarity after each choice" }
        ];
      case 2: // Reality Detective
        return [
          { icon: Target, text: 'Explore gentle evidence for and against each thought' },
          { icon: Star, text: 'Select the clues that feel most grounding' },
          { icon: TrendingUp, text: 'Let the balance guide you toward perspective' }
        ];
      case 3: // Maze Navigator
        return [
          { icon: Target, text: 'Move through the maze with calm, step-by-step choices' },
          { icon: Star, text: 'Choose the strategy card that feels most regulating' },
          { icon: TrendingUp, text: "Stay steady and I'll mirror your growing clarity" }
        ];
      case 4: // Reframe Master
        return [
          { icon: Star, text: 'Read the heavy thought with compassion' },
          { icon: Target, text: 'Shape a balanced reframe that feels nurturing' },
          { icon: TrendingUp, text: 'Compare it with my gentle suggestions' }
        ];
      case 5: // Emotion Bubbles
        return [
          { icon: Wind, text: 'Tap the bubble that feels closest to the emotion' },
          { icon: Target, text: 'Let the expressions guide your intuition' },
          { icon: TrendingUp, text: 'Notice intensity shifts to build emotional literacy' }
        ];
      case 6: // Mindful Garden
        return [
          { icon: Wind, text: 'Follow the breathing guide with gentle awareness' },
          { icon: Leaf, text: 'Complete mindfulness exercises to bloom your garden' },
          { icon: TrendingUp, text: "Stay present so I can celebrate your calm clarity" }
        ];
      default:
        return [];
    }
  };

  const getGameTag = () => {
    switch (gameIdNum) {
      case 6: return 'For Anxiety';
      case 1: return 'For Negative Thoughts';
      case 2: return 'For Overthinking';
      case 3: return 'For Problem Solving';
      case 4: return 'For Reframing';
      case 5: return 'For Emotions';
      default: return '';
    }
  };

  const getGameBackgroundColor = () => {
    switch (gameIdNum) {
      case 1: return '#E3F2FD'; // Light blue for Thought Sorter
      case 2: return '#F3E5F5'; // Light purple for Reality Detective
      case 3: return '#E0F2F1'; // Light teal for Maze Navigator
      case 4: return '#E1F5FE'; // Light blue for Reframe Master
      case 5: return '#FCE4EC'; // Light pink for Emotion Bubbles
      case 6: return '#F1F8E9'; // Light green for Mindful Garden
      default: return colors.background.primary;
    }
  };

  // Early returns for invalid states (AFTER all hooks are called)
  if (!game || !GameComponent) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary.pastelPurple} />
        <Text style={styles.loadingText}>Loading game...</Text>
      </View>
    );
  }

  // Get game icon component
  const getGameIcon = () => {
    const iconMap: Record<string, any> = {
      shuffle: Shuffle,
      target: Target,
      compass: Compass,
      lightbulb: Lightbulb,
      heart: Heart,
      brain2: Brain2,
    };
    
    const IconComponent = iconMap[game.icon] || Target;
    return <IconComponent size={60} color={game.color} />;
  };

  // Show intro screen first
  if (showIntro) {
    const features = getGameFeatures();
    const tag = getGameTag();
    const backgroundColor = getGameBackgroundColor();
    
    return (
      <ScrollView>
      <View style={[styles.introContainer, { backgroundColor }]}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        
        <View style={styles.introContent}>
          <Text style={styles.introTitle}>{game.title}</Text>
          {tag && (
            <View style={styles.tagContainer}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          )}
          <Text style={styles.introDescription}>{game.description}</Text>
          
          {/* Central Graphic */}
          <View style={styles.graphicContainer}>
            <View style={styles.graphicCircle}>
              <View style={styles.graphicCard}>
                <View style={styles.graphicIcon}>
                  {getGameIcon()}
                </View>
              </View>
            </View>
          </View>
          
          {/* Features List */}
          <View style={styles.featuresContainer}>
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <View key={index} style={styles.featureItem}>
                  <View style={styles.featureIconContainer}>
                    <Icon size={20} color={colors.secondary.softTeal} />
                  </View>
                  <Text style={styles.featureText}>{feature.text}</Text>
                </View>
              );
            })}
          </View>
          
          {/* Start Game Button */}
          <TouchableOpacity 
            style={styles.startGameButton}
            onPress={handleGameStart}
            activeOpacity={0.8}
          >
            <Text style={styles.startGameButtonText}>Begin Practice</Text>
          </TouchableOpacity>
        </View>
      </View>
      </ScrollView>
    );
  }
  
  return (
    <View style={styles.gameContainer}>
      <GameComponent
        onComplete={handleGameComplete}
        onQuit={handleGameQuit}
        gameData={gameData || { startTime: gameStartTimeRef.current, gameId: gameIdNum }}
        setGameData={setGameData}
      />
      
      {/* Custom Completion Modal */}
      {showCompletionModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.completionModal}>
            <LinearGradient
              colors={game?.gradient as [string, string] || ['#8b5cf6', '#6366f1']}
              style={styles.modalHeader}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.celebrationContainer}>
                <Text style={styles.celebrationEmoji}>🎉</Text>
                <Text style={styles.modalTitle}>Game Complete!</Text>
                <Text style={styles.modalSubtitle}>{completionData?.gameTitle}</Text>
              </View>
            </LinearGradient>
            
            <View style={styles.modalContent}>
              <View style={styles.scoreContainer}>
                <Text style={styles.scoreLabel}>Your Clarity</Text>
                <Text style={styles.scoreValue}>{completionData?.score || 0}</Text>
                <Text style={styles.scoreDescription}>moments of insight noted</Text>
                {completionData?.finalData?.xpEarned && (
                  <View style={styles.xpContainer}>
                    <Star size={20} color={colors.semantic.warning} />
                    <Text style={styles.xpText}>+{completionData.finalData.xpEarned} XP</Text>
                  </View>
                )}
              </View>
              
              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{totalPrompts}</Text>
                  <Text style={styles.statLabel}>Stages</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{supportiveCount}</Text>
                  <Text style={styles.statLabel}>Ups</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{heavyCount}</Text>
                  <Text style={styles.statLabel}>Downs</Text>
                </View>
              </View>
              <View style={styles.positivityContainer}>
                <View style={styles.positivityHeader}>
                  <Text style={styles.positivityTitle}>Positivity</Text>
                  <Text style={styles.positivityValue}>{positivityPercent}%</Text>
                </View>
                <View style={styles.positivityBarBackground}>
                  <View
                    style={[
                      styles.positivityBarFill,
                      { width: `${positivityPercent}%` }
                    ]}
                  />
                </View>
                <View style={styles.positivityLegend}>
                  <Text style={[styles.positivityLegendText, { color: colors.secondary.softTeal }]}>
                    {supportiveCount} ups
                  </Text>
                  <Text style={[styles.positivityLegendText, { color: colors.semantic.error }]}>
                    {heavyCount} downs
                  </Text>
                </View>
              </View>
              
              <View style={styles.buttonContainer}>
                <TouchableOpacity 
                  style={styles.secondaryButton} 
                  onPress={() => {
                    setShowCompletionModal(false);
                    router.back();
                  }}
                >
                  <Text style={styles.secondaryButtonText}>Back to Games</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
  },
  loadingText: {
    marginTop: spacing.md,
    ...typography.styles.body,
    color: colors.text.secondary,
  },
  header: {
    paddingTop: 60,
    paddingBottom: spacing['2xl'],
    paddingHorizontal: spacing.lg,
    ...shadows.lg,
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: spacing.lg,
    zIndex: 1,
    backgroundColor: colors.neutral.white,
    borderRadius: borderRadius.full,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  gameInfo: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  gameTitle: {
    fontSize: typography.sizes['4xl'],
    fontWeight: typography.weights.bold,
    color: colors.neutral.white,
    marginBottom: spacing.sm,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  gameDescription: {
    fontSize: typography.sizes.base,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 24,
    marginBottom: spacing.lg,
    textAlign: 'center',
    fontWeight: typography.weights.medium,
  },
  gameMeta: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    gap: spacing.xs,
  },
  metaText: {
    fontSize: typography.sizes.sm,
    color: colors.neutral.white,
    fontWeight: typography.weights.semiBold,
  },
  instructionsCard: {
    backgroundColor: colors.background.card,
    margin: spacing.lg,
    borderRadius: borderRadius['2xl'],
    padding: spacing.lg,
    ...shadows.md,
  },
  instructionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  instructionsTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  objectivesList: {
    gap: spacing.md,
  },
  objectiveItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  objectiveBullet: {
    width: 8,
    height: 8,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary.pastelPurple,
    marginTop: 6,
  },
  objectiveText: {
    flex: 1,
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    lineHeight: 22,
    fontWeight: typography.weights.medium,
  },
  buttonContainer: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  startButton: {
    backgroundColor: colors.primary.pastelPurple,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
    ...shadows.md,
  },
  startButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.neutral.white,
  },
  backToGamesButton: {
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  backToGamesText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  gameContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  
  // Completion Modal Styles
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  completionModal: {
    width: '90%',
    maxWidth: 400,
    backgroundColor: colors.neutral.white,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    ...shadows.xl,
  },
  modalHeader: {
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  celebrationContainer: {
    alignItems: 'center',
  },
  celebrationEmoji: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  modalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.neutral.white,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  modalSubtitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    color: colors.neutral.white,
    opacity: 0.9,
    textAlign: 'center',
  },
  modalContent: {
    padding: spacing.lg,
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.neutral.lightSand,
    borderRadius: borderRadius.lg,
  },
  scoreLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: typography.weights.bold,
    color: colors.primary.pastelPurple,
    marginBottom: spacing.xs,
  },
  scoreDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.neutral.lightSand,
    borderRadius: borderRadius.lg,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  positivityContainer: {
    backgroundColor: colors.neutral.lightSand,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  positivityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  positivityTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    color: colors.text.primary,
  },
  positivityValue: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.secondary.softTeal,
  },
  positivityBarBackground: {
    width: '100%',
    height: 8,
    borderRadius: borderRadius.full,
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
  },
  positivityBarFill: {
    height: '100%',
    borderRadius: borderRadius.full,
    backgroundColor: colors.secondary.softTeal,
  },
  positivityLegend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  positivityLegendText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary.pastelPurple,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  primaryButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semiBold,
    color: colors.neutral.white,
  },
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.neutral.lightSand,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.lg,
  },
  secondaryButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
  },
  xpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
    gap: spacing.xs,
    backgroundColor: 'rgba(255, 183, 77, 0.1)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.lg,
  },
  xpText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.semantic.warning,
  },
  // Intro Screen Styles
  introContainer: {
    flex: 1,
    paddingTop: 60,
  },
  introContent: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  introTitle: {
    ...createTextStyle('h1'),
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  tagContainer: {
    alignSelf: 'center',
    backgroundColor: '#E9D5FF',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    marginBottom: spacing.md,
  },
  tagText: {
    ...createTextStyle('caption'),
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semiBold,
    color: colors.primary.pastelPurple,
  },
  introDescription: {
    ...createTextStyle('body'),
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  graphicContainer: {
    alignItems: 'center',
    marginVertical: spacing.xl,
  },
  graphicCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#FFE5D9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  graphicCard: {
    width: 160,
    height: 160,
    borderRadius: 20,
    backgroundColor: 'rgba(233, 213, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  graphicIcon: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuresContainer: {
    marginBottom: spacing.xl,
    gap: spacing.lg,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  featureIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E0F2F1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureText: {
    flex: 1,
    ...createTextStyle('body'),
  },
  startGameButton: {
    backgroundColor: colors.secondary.softTeal,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
    ...shadows.md,
  },
  startGameButtonText: {
    ...createTextStyle('button'),
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.neutral.white,
  },
});
