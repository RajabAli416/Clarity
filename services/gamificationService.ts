// Gamification Service for CBT Therapy App
import { DatabaseService } from './databaseService';
import { GameSession, UserProgress, Achievement } from '@/types/user';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'streak' | 'skill' | 'progress' | 'special';
  requirements: {
    type: string;
    target: number;
    timeframe?: 'daily' | 'weekly' | 'monthly' | 'all-time';
  };
  rewards: {
    xp: number;
    badge?: string;
    unlock?: string;
  };
}

export interface UserLevel {
  level: number;
  currentXP: number;
  nextLevelXP: number;
  totalXP: number;
}

export class GamificationService {
  static achievements: Achievement[] = [
    {
      id: 'first-steps',
      title: 'First Steps',
      description: 'Complete your first therapy game',
      icon: '👶',
      category: 'progress',
      requirements: { type: 'games_completed', target: 1 },
      rewards: { xp: 100, badge: 'starter' }
    },
    {
      id: 'week-warrior',
      title: 'Week Warrior',
      description: 'Play games for 7 consecutive days',
      icon: '🔥',
      category: 'streak',
      requirements: { type: 'daily_streak', target: 7 },
      rewards: { xp: 500, badge: 'consistent' }
    },
    {
      id: 'thought-challenger',
      title: 'Thought Challenger',
      description: 'Successfully reframe 50 negative thoughts',
      icon: '🧠',
      category: 'skill',
      requirements: { type: 'thoughts_reframed', target: 50 },
      rewards: { xp: 300, unlock: 'advanced_reframing' }
    },
    {
      id: 'emotion-expert',
      title: 'Emotion Expert',
      description: 'Achieve 90%+ accuracy in emotion recognition games',
      icon: '❤️',
      category: 'skill',
      requirements: { type: 'emotion_accuracy', target: 90 },
      rewards: { xp: 400, badge: 'expert' }
    },
    {
      id: 'mindful-master',
      title: 'Mindful Master',
      description: 'Complete 20 mindfulness sessions',
      icon: '🧘',
      category: 'skill',
      requirements: { type: 'mindfulness_sessions', target: 20 },
      rewards: { xp: 600, unlock: 'advanced_mindfulness' }
    },
    {
      id: 'problem-solver',
      title: 'Problem Solver',
      description: 'Complete 15 maze navigation games',
      icon: '🗝️',
      category: 'skill',
      requirements: { type: 'mazes_completed', target: 15 },
      rewards: { xp: 350, badge: 'navigator' }
    },
    {
      id: 'streak-master',
      title: 'Streak Master',
      description: 'Maintain a 30-day playing streak',
      icon: '⚡',
      category: 'streak',
      requirements: { type: 'daily_streak', target: 30 },
      rewards: { xp: 1000, badge: 'legendary', unlock: 'special_modes' }
    }
  ];

  // Calculate user level based on total XP
  static calculateLevel(totalXP: number): UserLevel {
    // XP required for each level increases exponentially
    const baseXP = 100;
    const multiplier = 1.5;
    
    let level = 1;
    let xpForCurrentLevel = 0;
    let xpForNextLevel = baseXP;
    
    while (totalXP >= xpForNextLevel) {
      level++;
      xpForCurrentLevel = xpForNextLevel;
      xpForNextLevel = Math.floor(xpForCurrentLevel + (baseXP * Math.pow(multiplier, level - 1)));
    }
    
    return {
      level,
      currentXP: totalXP - xpForCurrentLevel,
      nextLevelXP: xpForNextLevel - xpForCurrentLevel,
      totalXP
    };
  }

  // Check for new achievements using real data
  static async checkAchievements(userId: string): Promise<Achievement[]> {
    const { gameSessions, moodHistory, userProgress } = await DatabaseService.getAITrainingData(userId);
    const existingAchievements = await DatabaseService.getUserAchievements(userId);
    const existingAchievementIds = existingAchievements.map(a => a.id);
    
    const newAchievements: Achievement[] = [];
    
    // Calculate current stats
    const stats = this.calculateProgressStats(gameSessions);
    
    this.achievements.forEach(achievement => {
      if (!existingAchievementIds.includes(achievement.id)) {
        const isUnlocked = this.evaluateAchievement(achievement, stats);
        if (isUnlocked) {
          newAchievements.push(achievement);
          // Unlock the achievement in the database
          DatabaseService.unlockAchievement(userId, {
            ...achievement,
            unlockedAt: new Date()
          });
        }
      }
    });
    
    return newAchievements;
  }

  // Check for new achievements (legacy method for backward compatibility)
  static checkAchievementsLegacy(userStats: any): Achievement[] {
    const newAchievements: Achievement[] = [];
    
    this.achievements.forEach(achievement => {
      if (!userStats.unlockedAchievements.includes(achievement.id)) {
        const isUnlocked = this.evaluateAchievement(achievement, userStats);
        if (isUnlocked) {
          newAchievements.push(achievement);
        }
      }
    });
    
    return newAchievements;
  }

  // Evaluate if achievement requirements are met
  private static evaluateAchievement(achievement: Achievement, userStats: any): boolean {
    const { type, target, timeframe } = achievement.requirements;
    
    switch (type) {
      case 'games_completed':
        return userStats.totalGames >= target;
      
      case 'daily_streak':
        return userStats.currentStreak >= target;
      
      case 'thoughts_reframed':
        return userStats.thoughtsReframed >= target;
      
      case 'emotion_accuracy':
        return userStats.emotionRecognitionAccuracy >= target;
      
      case 'mindfulness_sessions':
        return userStats.mindfulnessSessions >= target;
      
      case 'mazes_completed':
        return userStats.mazesCompleted >= target;
      
      default:
        return false;
    }
  }

  // Calculate XP reward for game completion
  static calculateGameXP(gameData: {
    gameId: number;
    accuracy: number;
    completionTime: number;
    difficulty: string;
    perfectRun: boolean;
  }): number {
    let baseXP = 50;
    
    // Difficulty multiplier
    const difficultyMultipliers = {
      'easy': 1.0,
      'medium': 1.5,
      'hard': 2.0
    };
    
    baseXP *= difficultyMultipliers[gameData.difficulty] || 1.0;
    
    // Accuracy bonus
    const accuracyBonus = Math.floor(gameData.accuracy * 50);
    
    // Speed bonus (faster completion = more XP)
    const speedBonus = gameData.completionTime < 300000 ? 25 : 0; // 5 minutes
    
    // Perfect run bonus
    const perfectBonus = gameData.perfectRun ? 100 : 0;
    
    return Math.floor(baseXP + accuracyBonus + speedBonus + perfectBonus);
  }

  // Generate motivational messages
  static generateMotivationalMessage(context: {
    streak: number;
    level: number;
    recentPerformance: 'improving' | 'stable' | 'declining';
    lastAchievement?: Achievement;
  }): string {
    const messages = {
      streak: [
        `Amazing ${context.streak}-day streak! Keep the momentum going! 🔥`,
        `You're on fire with ${context.streak} days in a row! 🚀`,
        `${context.streak} days of growth - you're building something incredible! ⭐`
      ],
      level: [
        `Level ${context.level} achieved! You're becoming stronger every day! 💪`,
        `Welcome to Level ${context.level}! New challenges await! 🎯`,
        `Level ${context.level} unlocked! Your mental health journey is progressing beautifully! 🌟`
      ],
      performance: {
        improving: [
          "Your progress is inspiring! Each step forward matters! 📈",
          "You're getting better every session. Keep pushing forward! 🎯",
          "Growth mindset activated! Your improvement is remarkable! 🌱"
        ],
        stable: [
          "Consistency is key to lasting change. You're doing great! 🎯",
          "Steady progress builds strong foundations. Keep it up! 🏗️",
          "Your commitment to regular practice is paying off! ⚡"
        ],
        declining: [
          "Every expert was once a beginner. You've got this! 💪",
          "Challenging times build resilience. You're stronger than you think! 🦾",
          "Progress isn't always linear. Trust the process! 🛤️"
        ]
      }
    };

    // Priority: recent achievement > streak milestones > level > performance
    if (context.lastAchievement) {
      return `🏆 ${context.lastAchievement.title} unlocked! ${context.lastAchievement.description}`;
    }
    
    if (context.streak > 0 && context.streak % 7 === 0) {
      return messages.streak[Math.floor(Math.random() * messages.streak.length)];
    }
    
    if ([5, 10, 15, 20, 25].includes(context.level)) {
      return messages.level[Math.floor(Math.random() * messages.level.length)];
    }
    
    const performanceMessages = messages.performance[context.recentPerformance];
    return performanceMessages[Math.floor(Math.random() * performanceMessages.length)];
  }

  // Progress tracking utilities
  static calculateProgressStats(gameHistory: GameSession[]): {
    totalGames: number;
    currentStreak: number;
    longestStreak: number;
    thoughtsReframed: number;
    emotionRecognitionAccuracy: number;
    mindfulnessSessions: number;
    mazesCompleted: number;
    averageSessionTime: number;
    improvementRate: number;
  } {
    const totalGames = gameHistory.length;
    
    // Calculate streaks
    const streaks = this.calculateStreaks(gameHistory);
    
    // Game-specific stats
    const thoughtsReframed = gameHistory
      .filter(game => game.gameId === 4 && game.completed)
      .reduce((sum, game) => sum + (game.data?.thoughtsReframed || 0), 0);
    
    const emotionGames = gameHistory.filter(game => game.gameId === 5 && game.completed);
    const emotionRecognitionAccuracy = emotionGames.length > 0 
      ? emotionGames.reduce((sum, game) => sum + (game.data?.accuracy || 0), 0) / emotionGames.length * 100
      : 0;
    
    const mindfulnessSessions = gameHistory.filter(game => game.gameId === 6 && game.completed).length;
    const mazesCompleted = gameHistory.filter(game => game.gameId === 3 && game.completed).length;
    
    // Average session time
    const completedSessions = gameHistory.filter(game => game.completed && game.startTime && game.endTime);
    const totalTime = completedSessions.reduce((sum, game) => 
      sum + (game.endTime!.getTime() - game.startTime!.getTime()), 0
    );
    const averageSessionTime = completedSessions.length > 0 ? totalTime / completedSessions.length : 0;
    
    // Improvement rate (comparing first half to second half performance)
    const improvementRate = this.calculateImprovementRate(gameHistory);
    
    return {
      totalGames,
      currentStreak: streaks.current,
      longestStreak: streaks.longest,
      thoughtsReframed,
      emotionRecognitionAccuracy,
      mindfulnessSessions,
      mazesCompleted,
      averageSessionTime,
      improvementRate
    };
  }

  private static calculateStreaks(gameHistory: GameSession[]): { current: number; longest: number } {
    if (gameHistory.length === 0) return { current: 0, longest: 0 };
    
    // Sort by date
    const sortedHistory = gameHistory
      .filter(session => session.completed && session.startTime)
      .sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
    
    if (sortedHistory.length === 0) return { current: 0, longest: 0 };
    
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 1;
    
    const today = new Date();
    const oneDayMs = 24 * 60 * 60 * 1000;
    
    // Check current streak (backwards from today)
    const lastGameDate = sortedHistory[sortedHistory.length - 1].startTime;
    if ((today.getTime() - lastGameDate.getTime()) <= oneDayMs) {
      currentStreak = 1;
      
      for (let i = sortedHistory.length - 2; i >= 0; i--) {
        const currentDate = sortedHistory[i + 1].startTime;
        const prevDate = sortedHistory[i].startTime;
        
        if ((currentDate.getTime() - prevDate.getTime()) <= oneDayMs) {
          currentStreak++;
        } else {
          break;
        }
      }
    }
    
    // Calculate longest streak
    for (let i = 1; i < sortedHistory.length; i++) {
      const currentDate = sortedHistory[i].startTime;
      const prevDate = sortedHistory[i - 1].startTime;
      
      if ((currentDate.getTime() - prevDate.getTime()) <= oneDayMs) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);
    
    return { current: currentStreak, longest: longestStreak };
  }

  private static calculateImprovementRate(gameHistory: GameSession[]): number {
    if (gameHistory.length < 6) return 0; // Need minimum data
    
    const completedSessions = gameHistory.filter(session => session.completed && session.score !== undefined);
    if (completedSessions.length < 6) return 0;
    
    const midPoint = Math.floor(completedSessions.length / 2);
    const firstHalf = completedSessions.slice(0, midPoint);
    const secondHalf = completedSessions.slice(midPoint);
    
    const firstHalfAvg = firstHalf.reduce((sum, game) => sum + (game.score || 0), 0) / firstHalf.length;
    const secondHalfAvg = secondHalf.reduce((sum, game) => sum + (game.score || 0), 0) / secondHalf.length;
    
    return ((secondHalfAvg - firstHalfAvg) * 100); // Percentage improvement
  }
}