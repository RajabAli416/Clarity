export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  preferences: UserPreferences;
  progress: UserProgress;
  onboardingCompleted?: boolean;
  isGuest?: boolean;
  aiInsights?: AIInsights;
  recommendedGames?: RecommendedGame[];
}

export interface AIInsights {
  profile_analysis: {
    patterns: string[];
    strengths: string[];
    recommendations: string[];
    goals: string[];
    risk_factors: string[];
    frequency: string;
    focus_areas?: string[];
    difficulty_level?: string;
    therapeutic_approach?: string;
  };
  generated_at: string;
  confidence_score: number;
}

export interface RecommendedGame {
  gameId: string;
  reason: string;
  priority: number;
}

export interface UserPreferences {
  notifications: boolean;
  moodTracking: boolean;
  reminderTime?: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'adaptive';
}

export interface UserProgress {
  level: number;
  totalGamesPlayed: number;
  streak: number;
  achievements: Achievement[];
  skillLevels: SkillLevel[];
  moodHistory: MoodEntry[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: Date;
}

export interface SkillLevel {
  skill: 'reframing' | 'mindfulness' | 'problemSolving' | 'emotionRecognition';
  level: number;
  progress: number; // 0-100
}

export interface MoodEntry {
  date: Date;
  mood: number; // 1-10
  notes?: string;
}