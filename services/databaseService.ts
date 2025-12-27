// Database Service for Firebase Firestore
import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  getDocs,
  Timestamp 
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { User, UserProgress, GameSession, MoodEntry, Achievement } from '@/types/user';
import { Game } from '@/types/game';

export class DatabaseService {
  // Optimized batch loading for essential data only
  static async getEssentialDataBatch(userId: string): Promise<{
    user: User | null;
    progress: UserProgress | null;
    recentMood: MoodEntry[];
    weeklyStats: any;
  }> {
    try {
      console.log('Starting essential data batch loading for user:', userId);
      
      // Single user document fetch with progress included
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      
      let user: User | null = null;
      let progress: UserProgress | null = null;
      
      if (userSnap.exists()) {
        const userData = userSnap.data();
        user = { id: userSnap.id, ...userData } as User;
        progress = userData.progress || null;
        console.log('User data loaded successfully');
      } else {
        console.log('User document not found');
      }

      // Parallel fetch for mood and stats with individual timeouts
      const [recentMood, weeklyStats] = await Promise.allSettled([
        this.getMoodHistory(userId, 7).catch(err => {
          console.warn('Failed to load mood history:', err);
          return [];
        }),
        this.getWeeklyStats(userId).catch(err => {
          console.warn('Failed to load weekly stats:', err);
          return { streak: 0, gamesPlayed: 0, averageMood: 7 };
        })
      ]);

      const moodData = recentMood.status === 'fulfilled' ? recentMood.value : [];
      const statsData = weeklyStats.status === 'fulfilled' ? weeklyStats.value : { streak: 0, gamesPlayed: 0, averageMood: 7 };

      console.log('Essential data batch loading completed');
      return {
        user,
        progress,
        recentMood: moodData,
        weeklyStats: statsData
      };
    } catch (error) {
      console.error('Error in essential data batch loading:', error);
      throw error;
    }
  }

  // Batch loading for better performance
  static async getUserDataBatch(userId: string): Promise<{
    user: User | null;
    progress: UserProgress | null;
    recentSessions: GameSession[];
    recentMood: MoodEntry[];
    achievements: Achievement[];
    weeklyStats: any;
  }> {
    try {
      const [
        user,
        progress,
        recentSessions,
        recentMood,
        achievements,
        weeklyStats
      ] = await Promise.all([
        this.getUser(userId),
        this.getUserProgress(userId),
        this.getGameSessions(userId, 10), // Reduced from 50
        this.getMoodHistory(userId, 7), // Reduced from 30
        this.getUserAchievements(userId),
        this.getWeeklyStats(userId)
      ]);

      return {
        user,
        progress,
        recentSessions,
        recentMood,
        achievements,
        weeklyStats
      };
    } catch (error) {
      console.error('Error in batch loading:', error);
      throw error;
    }
  }
  // User Management
  static async createUser(userData: Partial<User>): Promise<void> {
    if (!userData.id) throw new Error('User ID is required');
    
    const userRef = doc(db, 'users', userData.id);
    await setDoc(userRef, {
      ...userData,
      createdAt: Timestamp.now(),
      lastLogin: Timestamp.now()
    });
  }

  static async getUser(userId: string): Promise<User | null> {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      return { id: userSnap.id, ...userSnap.data() } as User;
    }
    return null;
  }

  static async updateUser(userId: string, updates: Partial<User>): Promise<void> {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      ...updates,
      lastUpdated: Timestamp.now()
    });
  }

  static async setUserPreference(userId: string, key: string, value: any): Promise<void> {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      [`preferences.${key}`]: value,
      lastUpdated: Timestamp.now()
    });
  }

  // Progress Tracking
  static async updateUserProgress(userId: string, progress: Partial<UserProgress>): Promise<void> {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      'progress': {
        ...progress,
        lastUpdated: Timestamp.now()
      }
    });
  }

  static async getUserProgress(userId: string): Promise<UserProgress | null> {
    // Optimize: Only fetch progress field instead of entire user document
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      const userData = userSnap.data();
      return userData.progress || null;
    }
    return null;
  }

  // Mood Tracking
  static async addMoodEntry(userId: string, mood: number, notes?: string): Promise<void> {
    const moodEntry: any = {
      date: new Date(),
      mood
    };

    // Only add notes if they exist and are not empty
    if (notes && notes.trim().length > 0) {
      moodEntry.notes = notes.trim();
    }

    const moodRef = collection(db, 'users', userId, 'moodHistory');
    await addDoc(moodRef, {
      ...moodEntry,
      date: Timestamp.fromDate(moodEntry.date)
    });
  }

  static async getMoodHistory(userId: string, days: number = 30): Promise<MoodEntry[]> {
    const moodRef = collection(db, 'users', userId, 'moodHistory');
    const q = query(
      moodRef,
      orderBy('date', 'desc'),
      limit(days)
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().date.toDate()
    })) as MoodEntry[];
  }

  // Game Sessions
  static async saveGameSession(session: Omit<GameSession, 'id'>): Promise<string> {
    const sessionRef = collection(db, 'gameSessions');
    const docRef = await addDoc(sessionRef, {
      ...session,
      startTime: Timestamp.fromDate(session.startTime),
      endTime: session.endTime ? Timestamp.fromDate(session.endTime) : null,
      createdAt: Timestamp.now()
    });
    return docRef.id;
  }

  static async getGameSessions(userId: string, limitCount: number = 50): Promise<GameSession[]> {
    const sessionsRef = collection(db, 'gameSessions');
    const q = query(
      sessionsRef,
      where('userId', '==', userId),
      orderBy('startTime', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      startTime: doc.data().startTime.toDate(),
      endTime: doc.data().endTime?.toDate() || null
    })) as GameSession[];
  }

  static async getGameSessionsByGame(userId: string, gameId: number): Promise<GameSession[]> {
    const sessionsRef = collection(db, 'gameSessions');
    const q = query(
      sessionsRef,
      where('userId', '==', userId),
      where('gameId', '==', gameId),
      orderBy('startTime', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      startTime: doc.data().startTime.toDate(),
      endTime: doc.data().endTime?.toDate() || null
    })) as GameSession[];
  }

  // Achievements
  static async unlockAchievement(userId: string, achievement: Achievement): Promise<void> {
    const achievementRef = collection(db, 'users', userId, 'achievements');
    await addDoc(achievementRef, {
      ...achievement,
      unlockedAt: Timestamp.now()
    });
  }

  static async getUserAchievements(userId: string): Promise<Achievement[]> {
    const achievementsRef = collection(db, 'users', userId, 'achievements');
    const q = query(achievementsRef, orderBy('unlockedAt', 'desc'));
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      ...doc.data(),
      unlockedAt: doc.data().unlockedAt.toDate()
    })) as Achievement[];
  }

  // Analytics and Insights
  static async getWeeklyStats(userId: string): Promise<{
    gamesPlayed: number;
    averageMood: number;
    streak: number;
    achievementsUnlocked: number;
  }> {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    // Get recent game sessions
    const sessions = await this.getGameSessions(userId, 100);
    const recentSessions = sessions.filter(session => 
      session.startTime >= oneWeekAgo
    );

    // Get recent mood entries
    const moodHistory = await this.getMoodHistory(userId, 7);
    const averageMood = moodHistory.length > 0 
      ? moodHistory.reduce((sum, entry) => sum + entry.mood, 0) / moodHistory.length 
      : 0;

    // Get recent achievements
    const achievements = await this.getUserAchievements(userId);
    const recentAchievements = achievements.filter(achievement => 
      achievement.unlockedAt >= oneWeekAgo
    );

    // Calculate streak (simplified - you might want more sophisticated logic)
    const streak = this.calculateStreak(recentSessions);

    return {
      gamesPlayed: recentSessions.length,
      averageMood: Math.round(averageMood * 10) / 10,
      streak,
      achievementsUnlocked: recentAchievements.length
    };
  }

  private static calculateStreak(sessions: GameSession[]): number {
    if (sessions.length === 0) return 0;

    // Sort sessions by date
    const sortedSessions = sessions.sort((a, b) => 
      b.startTime.getTime() - a.startTime.getTime()
    );

    let streak = 0;
    const today = new Date();
    const oneDayMs = 24 * 60 * 60 * 1000;

    // Check if there's a session today or yesterday
    const lastSession = sortedSessions[0];
    const daysSinceLastSession = Math.floor(
      (today.getTime() - lastSession.startTime.getTime()) / oneDayMs
    );

    if (daysSinceLastSession <= 1) {
      streak = 1;
      
      // Count consecutive days backwards
      for (let i = 1; i < sortedSessions.length; i++) {
        const currentSession = sortedSessions[i];
        const prevSession = sortedSessions[i - 1];
        
        const daysBetween = Math.floor(
          (prevSession.startTime.getTime() - currentSession.startTime.getTime()) / oneDayMs
        );
        
        if (daysBetween === 1) {
          streak++;
        } else {
          break;
        }
      }
    }

    return streak;
  }

  // AI Data for Pattern Analysis
  static async getAITrainingData(userId: string): Promise<{
    gameSessions: GameSession[];
    moodHistory: MoodEntry[];
    userProgress: UserProgress | null;
  }> {
    const [gameSessions, moodHistory, userProgress] = await Promise.all([
      this.getGameSessions(userId, 100),
      this.getMoodHistory(userId, 30),
      this.getUserProgress(userId)
    ]);

    return {
      gameSessions,
      moodHistory,
      userProgress
    };
  }
}
