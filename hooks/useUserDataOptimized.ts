// Optimized hook for managing user data with Firebase
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { User, UserProgress, GameSession, MoodEntry, Achievement } from '@/types/user';
import { DatabaseService } from '@/services/databaseService';
import { GamificationService } from '@/services/gamificationService';
import { CBTAIEngine } from '@/utils/aiLogic';
import { aiService, AIInsights, RecommendedGame } from '@/services/aiService';
import { PerformanceMonitor } from '@/utils/performance';

export interface UseUserDataReturn {
  user: User | null;
  userProgress: UserProgress | null;
  gameSessions: GameSession[];
  moodHistory: MoodEntry[];
  achievements: Achievement[];
  weeklyStats: {
    gamesPlayed: number;
    averageMood: number;
    streak: number;
    achievementsUnlocked: number;
  } | null;
  aiRecommendations: any[];
  aiInsights: AIInsights | null;
  recommendedGames: RecommendedGame[];
  loading: boolean;
  error: string | null;
  
  // Actions
  updateMood: (mood: number, notes?: string) => Promise<void>;
  saveGameSession: (session: Omit<GameSession, 'id' | 'userId'>) => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
  refreshData: () => Promise<void>;
}

// Cache for user data
const dataCache = new Map<string, {
  data: any;
  timestamp: number;
  ttl: number; // Time to live in milliseconds
}>();

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const QUICK_CACHE_TTL = 30 * 1000; // 30 seconds for frequently changing data

export function useUserDataOptimized(userId: string | undefined): UseUserDataReturn {
  const [user, setUser] = useState<User | null>(null);
  const [userProgress, setUserProgress] = useState<UserProgress | null>(null);
  const [gameSessions, setGameSessions] = useState<GameSession[]>([]);
  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [weeklyStats, setWeeklyStats] = useState<any>(null);
  const [aiRecommendations, setAiRecommendations] = useState<any[]>([]);
  const [aiInsights, setAiInsights] = useState<AIInsights | null>(null);
  const [recommendedGames, setRecommendedGames] = useState<RecommendedGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Prevent multiple simultaneous calls
  const [isLoadingEssential, setIsLoadingEssential] = useState(false);
  const hasLoadedData = useRef(false);

  // Check if data is cached and still valid
  const getCachedData = useCallback((key: string, ttl: number = CACHE_TTL) => {
    const cached = dataCache.get(key);
    if (cached && Date.now() - cached.timestamp < ttl) {
      return cached.data;
    }
    return null;
  }, []);

  // Cache data
  const setCachedData = useCallback((key: string, data: any, ttl: number = CACHE_TTL) => {
    dataCache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }, []);

  // Load essential data first (fast) - OPTIMIZED BATCH LOADING
  const loadEssentialData = useCallback(async () => {
    if (isLoadingEssential) {
      console.log('loadEssentialData already in progress, skipping...');
      return;
    }
    
    console.log('Starting loadEssentialData for user:', userId);
    setIsLoadingEssential(true);
    return PerformanceMonitor.measureAsync('loadEssentialData', async () => {
      try {
        // Check if we have cached essential data
        const cachedEssential = getCachedData(`essential_${userId}`, QUICK_CACHE_TTL);
        
        if (cachedEssential) {
          // Use cached data immediately
          const { user, progress, recentMood, weeklyStats } = cachedEssential;
          if (user) setUser(user);
          if (progress) setUserProgress(progress);
          if (recentMood) setMoodHistory(recentMood);
          if (weeklyStats) setWeeklyStats(weeklyStats);
          return;
        }

        // Use optimized batch loading with retry mechanism
        let essentialData;
        let retryCount = 0;
        const maxRetries = 2;
        
        while (retryCount <= maxRetries) {
          try {
            essentialData = await Promise.race([
              DatabaseService.getEssentialDataBatch(userId),
              new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Database timeout')), 8000) // 8 seconds timeout
              )
            ]) as any;
            break; // Success, exit retry loop
          } catch (err) {
            retryCount++;
            if (retryCount > maxRetries) {
              throw err; // Re-throw if max retries exceeded
            }
            console.warn(`Database call failed, retrying (${retryCount}/${maxRetries}):`, err);
            // Wait before retry (exponential backoff)
            await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
          }
        }

        // Cache the essential data
        setCachedData(`essential_${userId}`, essentialData, QUICK_CACHE_TTL);

        // Update state
        if (essentialData.user) setUser(essentialData.user);
        if (essentialData.progress) setUserProgress(essentialData.progress);
        if (essentialData.recentMood) setMoodHistory(essentialData.recentMood);
        if (essentialData.weeklyStats) setWeeklyStats(essentialData.weeklyStats);

      } catch (err) {
        console.error('Error loading essential data:', err);
        
        // Try to use individual cached data as fallback
        const cachedUser = getCachedData(`user_${userId}`);
        const cachedProgress = getCachedData(`progress_${userId}`);
        const cachedMood = getCachedData(`mood_${userId}`, QUICK_CACHE_TTL);
        const cachedStats = getCachedData(`stats_${userId}`, QUICK_CACHE_TTL);

        if (cachedUser) setUser(cachedUser);
        if (cachedProgress) setUserProgress(cachedProgress);
        if (cachedMood) setMoodHistory(cachedMood);
        if (cachedStats) setWeeklyStats(cachedStats);

        // If no cached data available, create minimal fallback data
        if (!cachedUser && !cachedProgress && !cachedMood && !cachedStats) {
          console.warn('No cached data available, creating minimal fallback data');
          
          // Create minimal user data as fallback
          const fallbackUser = {
            id: userId,
            email: 'user@example.com',
            name: 'User',
            createdAt: new Date(),
            preferences: {
              notifications: true,
              moodTracking: true,
              difficulty: 'adaptive'
            },
            progress: {
              level: 1,
              totalGamesPlayed: 0,
              streak: 0,
              achievements: [],
              skillLevels: [],
              moodHistory: []
            }
          };
          
          setUser(fallbackUser);
          setUserProgress(fallbackUser.progress);
          setMoodHistory([]);
          setWeeklyStats({ streak: 0, gamesPlayed: 0, averageMood: 7 });
          
          // Don't set error for timeout - just use fallback data
          if (!err?.message?.includes('timeout')) {
            setError(err instanceof Error ? err.message : 'Failed to load essential data');
          }
        }
      } finally {
        setIsLoadingEssential(false);
      }
    });
  }, [userId, getCachedData, setCachedData, isLoadingEssential]);

  // Load secondary data in background (slower)
  const loadSecondaryData = useCallback(async () => {
    try {
      // Load game sessions (recent only)
      const sessionsData = getCachedData(`sessions_${userId}`) || 
        await DatabaseService.getGameSessions(userId, 10); // Reduced from 50 to 10
      setGameSessions(sessionsData);
      setCachedData(`sessions_${userId}`, sessionsData);

      // Load achievements
      const achievementsData = getCachedData(`achievements_${userId}`) || 
        await DatabaseService.getUserAchievements(userId);
      setAchievements(achievementsData);
      setCachedData(`achievements_${userId}`, achievementsData);

      // Generate AI recommendations (non-blocking)
      try {
        const recommendations = await CBTAIEngine.generatePersonalizedRecommendations(userId);
        setAiRecommendations(recommendations);
      } catch (err) {
        console.warn('Failed to generate AI recommendations:', err);
        // Use fallback recommendations
        setAiRecommendations([
          { gameId: 1, reason: 'Start with basic CBT techniques', priority: 'high' },
          { gameId: 2, reason: 'Build emotional awareness', priority: 'medium' }
        ]);
      }

      // Load AI insights (non-blocking, with timeout)
      try {
        const aiData = await Promise.race([
          aiService.getUserInsights(userId),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('AI service timeout')), 2000) // 2s timeout
          )
        ]);
        
        if (aiData.success) {
          setAiInsights(aiData.insights);
          setRecommendedGames(aiData.recommendedGames);
        }
      } catch (err) {
        console.warn('AI insights unavailable, using fallback:', err);
        // Use fallback insights
        setAiInsights({
          profile_analysis: {
            patterns: ['General mental health support'],
            strengths: ['Motivated to improve'],
            recommendations: ['Start with basic CBT techniques']
          },
          generated_at: new Date().toISOString(),
          confidence_score: 0.7
        });
        setRecommendedGames([
          { gameId: 1, reason: 'Good starting point for CBT', priority: 'high' },
          { gameId: 2, reason: 'Helpful for emotion regulation', priority: 'medium' }
        ]);
      }

    } catch (err) {
      console.error('Error loading secondary data:', err);
      // Don't set error for secondary data failures
    }
  }, [userId, getCachedData, setCachedData]);

  // Main data loading function
  const loadUserData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      if (!userId || userId.trim() === '') {
        console.warn('Invalid userId provided to useUserData');
        setLoading(false);
        return;
      }

      // Load essential data first (fast)
      await loadEssentialData();
      
      // Mark as loaded for essential data
      setLoading(false);
      
      // Load secondary data in background (non-blocking)
      loadSecondaryData();

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user data');
      console.error('Error loading user data:', err);
      setLoading(false);
    }
  }, [userId, loadEssentialData, loadSecondaryData]);

  const updateMood = useCallback(async (mood: number, notes?: string) => {
    try {
      await DatabaseService.addMoodEntry(userId, mood, notes);
      
      // Invalidate mood cache
      dataCache.delete(`mood_${userId}`);
      dataCache.delete(`stats_${userId}`);
      
      // Refresh mood history and stats
      const [updatedMoodHistory, updatedStats] = await Promise.all([
        DatabaseService.getMoodHistory(userId, 7),
        DatabaseService.getWeeklyStats(userId)
      ]);
      
      setMoodHistory(updatedMoodHistory);
      setWeeklyStats(updatedStats);
      
    } catch (err) {
      console.error('Mood update error:', err);
      setError(err instanceof Error ? err.message : 'Failed to update mood');
      throw err;
    }
  }, [userId]);

  const saveGameSession = useCallback(async (session: Omit<GameSession, 'id' | 'userId'>) => {
    try {
      const sessionId = await DatabaseService.saveGameSession({
        ...session,
        userId
      });
      
      // Invalidate relevant caches
      dataCache.delete(`sessions_${userId}`);
      dataCache.delete(`progress_${userId}`);
      dataCache.delete(`stats_${userId}`);
      
      // Refresh data in background
      const [updatedSessions, updatedProgress, updatedStats] = await Promise.all([
        DatabaseService.getGameSessions(userId, 10),
        DatabaseService.getUserProgress(userId),
        DatabaseService.getWeeklyStats(userId)
      ]);
      
      setGameSessions(updatedSessions);
      setUserProgress(updatedProgress);
      setWeeklyStats(updatedStats);
      
      // Check for new achievements (non-blocking)
      GamificationService.checkAchievements(userId).then(async (newAchievements) => {
        if (newAchievements.length > 0) {
          const updatedAchievements = await DatabaseService.getUserAchievements(userId);
          setAchievements(updatedAchievements);
        }
      }).catch(err => console.warn('Achievement check failed:', err));
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save game session');
      throw err;
    }
  }, [userId]);

  const updateUser = useCallback(async (updates: Partial<User>) => {
    try {
      if (!userId || userId.trim() === '') {
        throw new Error('Invalid user ID');
      }

      await DatabaseService.updateUser(userId, updates);
      setUser(prev => prev ? { ...prev, ...updates } : null);
      
      // Invalidate user cache
      dataCache.delete(`user_${userId}`);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user');
      throw err;
    }
  }, [userId]);

  const refreshData = useCallback(async () => {
    // Clear all caches
    dataCache.clear();
    hasLoadedData.current = false;
    await loadUserData();
  }, [loadUserData]);

  useEffect(() => {
    if (userId && !hasLoadedData.current) {
      hasLoadedData.current = true;
      setIsLoadingEssential(false); // Reset loading flag
      loadUserData();
    } else if (!userId) {
      // If no userId, reset all data and set loading to false
      hasLoadedData.current = false;
      setIsLoadingEssential(false);
      setUser(null);
      setUserProgress(null);
      setGameSessions([]);
      setMoodHistory([]);
      setAchievements([]);
      setWeeklyStats(null);
      setAiRecommendations([]);
      setAiInsights(null);
      setRecommendedGames([]);
      setLoading(false);
      setError(null);
    }
  }, [userId]); // Removed loadUserData from dependencies to prevent circular dependency

  // Memoize return value to prevent unnecessary re-renders
  return useMemo(() => ({
    user,
    userProgress,
    gameSessions,
    moodHistory,
    achievements,
    weeklyStats,
    aiRecommendations,
    aiInsights,
    recommendedGames,
    loading,
    error,
    updateMood,
    saveGameSession,
    updateUser,
    refreshData
  }), [
    user,
    userProgress,
    gameSessions,
    moodHistory,
    achievements,
    weeklyStats,
    aiRecommendations,
    aiInsights,
    recommendedGames,
    loading,
    error,
    updateMood,
    saveGameSession,
    updateUser,
    refreshData
  ]);
}
