// Custom hook for managing user data with Firebase
import { useState, useEffect } from 'react';
import { User, UserProgress, GameSession, MoodEntry, Achievement } from '@/types/user';
import { DatabaseService } from '@/services/databaseService';
import { GamificationService } from '@/services/gamificationService';
import { CBTAIEngine } from '@/utils/aiLogic';
import { aiService, AIInsights, RecommendedGame } from '@/services/aiService';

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

export function useUserData(userId: string): UseUserDataReturn {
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

  const loadUserData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check if userId is valid
      if (!userId || userId.trim() === '') {
        console.warn('Invalid userId provided to useUserData');
        setLoading(false);
        return;
      }

      // Load all user data in parallel
      const [
        userData,
        progressData,
        sessionsData,
        moodData,
        achievementsData,
        statsData
      ] = await Promise.all([
        DatabaseService.getUser(userId),
        DatabaseService.getUserProgress(userId),
        DatabaseService.getGameSessions(userId, 50),
        DatabaseService.getMoodHistory(userId, 30),
        DatabaseService.getUserAchievements(userId),
        DatabaseService.getWeeklyStats(userId)
      ]);

      setUser(userData);
      setUserProgress(progressData);
      setGameSessions(sessionsData);
      setMoodHistory(moodData);
      setAchievements(achievementsData);
      setWeeklyStats(statsData);

      // Generate AI recommendations
      const recommendations = await CBTAIEngine.generatePersonalizedRecommendations(userId);
      setAiRecommendations(recommendations);

      // Load AI insights and recommended games
      try {
        const aiData = await aiService.getUserInsights(userId);
        if (aiData.success) {
          setAiInsights(aiData.insights);
          setRecommendedGames(aiData.recommendedGames);
        }
      } catch (err) {
        console.warn('Failed to load AI insights:', err);
      }

      // Check for new achievements
      const newAchievements = await GamificationService.checkAchievements(userId);
      if (newAchievements.length > 0) {
        // Refresh achievements list
        const updatedAchievements = await DatabaseService.getUserAchievements(userId);
        setAchievements(updatedAchievements);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user data');
      console.error('Error loading user data:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateMood = async (mood: number, notes?: string) => {
    try {
      await DatabaseService.addMoodEntry(userId, mood, notes);
      
      // Refresh mood history
      const updatedMoodHistory = await DatabaseService.getMoodHistory(userId, 30);
      setMoodHistory(updatedMoodHistory);
      
      // Update weekly stats
      const updatedStats = await DatabaseService.getWeeklyStats(userId);
      setWeeklyStats(updatedStats);
      
    } catch (err) {
      console.error('Mood update error:', err);
      setError(err instanceof Error ? err.message : 'Failed to update mood');
      throw err;
    }
  };

  const saveGameSession = async (session: Omit<GameSession, 'id' | 'userId'>) => {
    try {
      const sessionId = await DatabaseService.saveGameSession({
        ...session,
        userId
      });
      
      // Refresh game sessions
      const updatedSessions = await DatabaseService.getGameSessions(userId, 50);
      setGameSessions(updatedSessions);
      
      // Update progress
      const updatedProgress = await DatabaseService.getUserProgress(userId);
      setUserProgress(updatedProgress);
      
      // Update weekly stats
      const updatedStats = await DatabaseService.getWeeklyStats(userId);
      setWeeklyStats(updatedStats);
      
      // Check for new achievements
      const newAchievements = await GamificationService.checkAchievements(userId);
      if (newAchievements.length > 0) {
        const updatedAchievements = await DatabaseService.getUserAchievements(userId);
        setAchievements(updatedAchievements);
      }
      
      // Generate new AI recommendations
      const recommendations = await CBTAIEngine.generatePersonalizedRecommendations(userId);
      setAiRecommendations(recommendations);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save game session');
      throw err;
    }
  };

  const updateUser = async (updates: Partial<User>) => {
    try {
      // Check if userId is valid
      if (!userId || userId.trim() === '') {
        throw new Error('Invalid user ID');
      }

      await DatabaseService.updateUser(userId, updates);
      setUser(prev => prev ? { ...prev, ...updates } : null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user');
      throw err;
    }
  };

  const refreshData = async () => {
    await loadUserData();
  };

  useEffect(() => {
    if (userId) {
      loadUserData();
    }
  }, [userId]);

  return {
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
  };
}
