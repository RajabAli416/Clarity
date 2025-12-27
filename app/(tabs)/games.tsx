import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Shuffle, Target, Compass, Lightbulb, Heart, Brain as Brain2, Clock, Star, Play } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useUserDataOptimized } from '@/hooks/useUserDataOptimized';
import { GAMES } from '@/constants/games';
import { router } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import { colors, typography, spacing, borderRadius, gradients, difficultyColors, shadows } from '@/constants/designSystem';
import { commonStyles } from '@/utils/styles';
import LoadingState from '@/components/LoadingState';
import SwipeableTabScreen from '@/components/SwipeableTabScreen';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;

// Icon mapping for games
const iconMap = {
  'shuffle': Shuffle,
  'target': Target,
  'compass': Compass,
  'lightbulb': Lightbulb,
  'heart': Heart,
  'brain2': Brain2,
};

export default function GamesScreen() {
  const { user: authUser } = useAuth();
  const userId = authUser?.id;
  const isFocused = useIsFocused();
  
  const {
    gameSessions,
    recommendedGames,
    loading,
    error,
    refreshData
  } = useUserDataOptimized(userId || undefined);

  const [refreshing, setRefreshing] = useState(false);
  const contentFadeAnim = useRef(new Animated.Value(0)).current;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refreshData();
    } finally {
      setRefreshing(false);
    }
  }, [refreshData]);

  const handleGamePress = (gameId: number) => {
    router.push(`/games/${gameId}`);
  };

  // Fade in content when loading is done
  useEffect(() => {
    if (!loading) {
      Animated.timing(contentFadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
    }
  }, [loading, contentFadeAnim]);

  // Fade in content when tab comes into focus (on tab switch)
  useEffect(() => {
    if (isFocused && !loading) {
      contentFadeAnim.setValue(0);
      requestAnimationFrame(() => {
        Animated.timing(contentFadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }).start();
      });
    }
  }, [isFocused, loading, contentFadeAnim]);

  const getGameStats = (gameId: number) => {
    const sessions = gameSessions.filter(session => session.gameId === gameId);
    const completedSessions = sessions.filter(session => session.completed);
    const avgScore = completedSessions.length > 0 
      ? Math.round(completedSessions.reduce((sum, session) => sum + (session.score || 0), 0) / completedSessions.length)
      : 0;
    
    return {
      timesPlayed: sessions.length,
      avgScore,
    };
  };

  const isRecommended = (gameId: number) => {
    return recommendedGames.some(rec => rec.gameId === gameId);
  };

  const getDifficultyColor = (difficulty) => {
    const difficultyKey = difficulty.toLowerCase().replace(' ', '-') as keyof typeof difficultyColors;
    return difficultyColors[difficultyKey] || difficultyColors.beginner;
  };

  const renderGameCard = (game) => {
    const IconComponent = iconMap[game.icon] || Shuffle;
    const stats = getGameStats(game.id);
    const isRecommendedGame = isRecommended(game.id);
    const difficultyColor = getDifficultyColor(game.difficulty);
    
    return (
      <TouchableOpacity 
        key={game.id} 
        style={styles.gameCard}
        onPress={() => handleGamePress(game.id)}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={game.gradient}
          style={styles.gameCardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {isRecommendedGame && (
            <View style={styles.recommendedBadge}>
              <Star size={12} color={colors.neutral.white} />
            </View>
          )}
          
          <View style={styles.gameCardContent}>
            <View style={styles.gameHeader}>
              <View style={styles.iconContainer}>
                <IconComponent size={24} color={colors.neutral.white} />
              </View>
              <View style={styles.gameInfo}>
                <Text style={styles.gameTitle}>{game.title}</Text>
                <View style={styles.gameMeta}>
                  <Clock size={12} color="rgba(255, 255, 255, 0.8)" />
                  <Text style={styles.gameDuration}>{game.duration}</Text>
                </View>
              </View>
            </View>
            
            <Text style={styles.gameDescription}>{game.description}</Text>
            
            <View style={styles.gameFooter}>
              <View style={styles.techniqueTag}>
                <Text style={styles.techniqueText}>{game.cbtTechnique}</Text>
              </View>
              <View style={[styles.difficultyBadge, { backgroundColor: difficultyColor.background }]}>
                <Text style={[styles.difficultyText, { color: difficultyColor.text }]}>{game.difficulty}</Text>
              </View>
            </View>
            
            {stats.timesPlayed > 0 && (
              <View style={styles.statsContainer}>
                <Text style={styles.statsText}>Played {stats.timesPlayed} times • Avg clarity: {stats.avgScore}</Text>
              </View>
            )}
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  if (!userId) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Please log in to access therapy games.</Text>
      </View>
    );
  }

  if (loading) {
    return <LoadingState message="Loading therapy games" />;
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <SwipeableTabScreen currentTab="games">
    <Animated.View style={[styles.container, { opacity: contentFadeAnim }]}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#6366f1"
            colors={['#6366f1']}
          />
        }
      >
        {/* Clean Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Therapy Games</Text>
          <Text style={styles.headerSubtitle}>
            Interactive CBT skill building
          </Text>
        </View>

        {/* Games Grid */}
        <View style={styles.gamesGrid}>
          {GAMES.map(renderGameCard)}
        </View>
      </ScrollView>
    </Animated.View>
    </SwipeableTabScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollContent: {
    paddingBottom: 160,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: isSmallScreen ? 16 : spacing.lg,
    paddingBottom: spacing.xl,
    backgroundColor: colors.background.primary,
  },
  headerTitle: {
    ...typography.styles.h1,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  headerSubtitle: {
    ...typography.styles.bodySmall,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
  },
  gamesGrid: {
    paddingHorizontal: isSmallScreen ? 16 : spacing.lg,
    gap: isSmallScreen ? 12 : spacing.lg,
  },
  gameCard: {
    borderRadius: borderRadius['2xl'],
    overflow: 'hidden',
    ...shadows.lg,
  },
  gameCardGradient: {
    padding: isSmallScreen ? 12 : spacing.lg,
    minHeight: isSmallScreen ? 140 : 160,
  },
  gameCardContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  gameHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  iconContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: borderRadius.lg,
    padding: spacing.sm,
    marginRight: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  gameInfo: {
    flex: 1,
  },
  gameTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.neutral.white,
    marginBottom: spacing.xs,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  gameMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  gameDuration: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: typography.weights.medium,
  },
  gameDescription: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  gameFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  techniqueTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  techniqueText: {
    fontSize: typography.sizes.xs,
    color: colors.neutral.white,
    fontWeight: typography.weights.semiBold,
  },
  difficultyBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  difficultyText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semiBold,
  },
  statsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  statsText: {
    fontSize: typography.sizes.xs,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: typography.weights.medium,
    textAlign: 'center',
  },
  recommendedBadge: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    backgroundColor: 'rgba(251, 191, 36, 0.9)',
    borderRadius: borderRadius.full,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
    borderWidth: 2,
    borderColor: colors.neutral.white,
    ...shadows.sm,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.background.primary,
  },
  errorText: {
    ...typography.styles.body,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});