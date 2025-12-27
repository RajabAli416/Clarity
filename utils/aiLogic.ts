// AI Logic for CBT Therapy App
import { GameSession, MoodEntry, UserProgress } from '@/types/user';
import { DatabaseService } from '@/services/databaseService';

export interface UserGameData {
  userId: string;
  gameId: number;
  sessionData: {
    choices: any[];
    reactionTimes: number[];
    accuracy: number;
    completionTime: number;
    mistakePatterns: string[];
  };
  timestamp: Date;
}

export interface AIRecommendation {
  gameId: number;
  priority: number;
  reason: string;
  adaptations: {
    difficulty: 'easy' | 'medium' | 'hard';
    focusAreas: string[];
    customContent?: any;
  };
}

export class CBTAIEngine {
  // Analyze user behavior patterns
  static analyzeGameSession(sessionData: UserGameData): {
    cognitivePatterns: string[];
    emotionalState: string;
    skillAreas: { [key: string]: number };
    recommendations: string[];
  } {
    const { choices, reactionTimes, accuracy, mistakePatterns } = sessionData.sessionData;
    
    // Pattern recognition
    const cognitivePatterns = this.identifyCognitivePatterns(choices, mistakePatterns);
    
    // Emotional state inference
    const emotionalState = this.inferEmotionalState(reactionTimes, accuracy);
    
    // Skill assessment
    const skillAreas = this.assessSkillLevels(sessionData);
    
    // Generate recommendations
    const recommendations = this.generateRecommendations(
      cognitivePatterns, 
      emotionalState, 
      skillAreas
    );
    
    return {
      cognitivePatterns,
      emotionalState,
      skillAreas,
      recommendations
    };
  }

  // Identify cognitive distortion patterns
  static identifyCognitivePatterns(choices: any[], mistakes: string[]): string[] {
    const patterns = [];
    
    // All-or-nothing thinking detection
    const extremeChoices = choices.filter(c => c.extremeRating > 8).length;
    if (extremeChoices / choices.length > 0.6) {
      patterns.push('all-or-nothing-thinking');
    }
    
    // Catastrophizing detection
    const catastrophicChoices = choices.filter(c => 
      c.category === 'worst-case-scenario'
    ).length;
    if (catastrophicChoices > choices.length * 0.4) {
      patterns.push('catastrophizing');
    }
    
    // Negative filtering
    const negativeChoices = choices.filter(c => c.valence === 'negative').length;
    if (negativeChoices / choices.length > 0.7) {
      patterns.push('negative-filtering');
    }
    
    return patterns;
  }

  // Infer emotional state from gameplay metrics
  static inferEmotionalState(reactionTimes: number[], accuracy: number): string {
    const avgReactionTime = reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length;
    
    // Fast, low accuracy = anxious/impulsive
    if (avgReactionTime < 1000 && accuracy < 0.6) {
      return 'anxious';
    }
    
    // Slow, low accuracy = depressed/ruminating
    if (avgReactionTime > 3000 && accuracy < 0.7) {
      return 'depressed';
    }
    
    // Consistent good performance = stable
    if (accuracy > 0.8 && avgReactionTime < 2500) {
      return 'stable';
    }
    
    return 'neutral';
  }

  // Assess skill levels across CBT domains
  static assessSkillLevels(sessionData: UserGameData): { [key: string]: number } {
    const gameSkillMap = {
      1: 'cognitive-restructuring',
      2: 'evidence-examination', 
      3: 'problem-solving',
      4: 'cognitive-reframing',
      5: 'emotion-recognition',
      6: 'mindfulness'
    };
    
    const skill = gameSkillMap[sessionData.gameId];
    const performance = sessionData.sessionData.accuracy;
    
    return {
      [skill]: Math.round(performance * 100)
    };
  }

  // Generate personalized recommendations based on real user data
  static async generatePersonalizedRecommendations(userId: string): Promise<AIRecommendation[]> {
    const { gameSessions, moodHistory, userProgress } = await DatabaseService.getAITrainingData(userId);
    
    const recommendations: AIRecommendation[] = [];
    
    // Analyze recent performance patterns
    const recentSessions = gameSessions.slice(0, 10);
    const recentMood = moodHistory.slice(0, 7);
    
    // Mood-based recommendations
    if (recentMood.length > 0) {
      const avgMood = recentMood.reduce((sum, entry) => sum + entry.mood, 0) / recentMood.length;
      
      if (avgMood < 5) {
        recommendations.push({
          gameId: 6, // Mindful Garden
          priority: 1,
          reason: 'Your mood has been low recently. Mindfulness exercises can help improve your emotional state.',
          adaptations: {
            difficulty: 'easy',
            focusAreas: ['breathing', 'grounding'],
            customContent: { duration: 10, guided: true }
          }
        });
      }
    }
    
    // Skill gap analysis
    const skillPerformance = this.analyzeSkillPerformance(recentSessions);
    const weakestSkill = Object.entries(skillPerformance).reduce((a, b) => 
      a[1] < b[1] ? a : b
    );
    
    if (weakestSkill[1] < 60) {
      const gameMap = {
        'cognitive-restructuring': 1,
        'evidence-examination': 2,
        'problem-solving': 3,
        'cognitive-reframing': 4,
        'emotion-recognition': 5,
        'mindfulness': 6
      };
      
      const gameId = gameMap[weakestSkill[0] as keyof typeof gameMap];
      if (gameId) {
        recommendations.push({
          gameId,
          priority: 2,
          reason: `Your ${weakestSkill[0].replace('-', ' ')} skills could use some practice.`,
          adaptations: {
            difficulty: 'easy',
            focusAreas: [weakestSkill[0]],
            customContent: { hints: true, extraTime: true }
          }
        });
      }
    }
    
    // Engagement pattern analysis
    const engagementLevel = this.calculateEngagementLevel(gameSessions);
    if (engagementLevel < 0.3) {
      recommendations.push({
        gameId: 5, // Emotion Bubbles - fun and engaging
        priority: 3,
        reason: 'Try this engaging game to get back into your routine!',
        adaptations: {
          difficulty: 'easy',
          focusAreas: ['fun', 'engagement'],
          customContent: { rewards: true, celebration: true }
        }
      });
    }
    
    // Streak maintenance
    const currentStreak = userProgress?.streak || 0;
    if (currentStreak > 0 && currentStreak < 7) {
      recommendations.push({
        gameId: 1, // Thought Sorter - quick and effective
        priority: 4,
        reason: `Keep your ${currentStreak}-day streak going with a quick game!`,
        adaptations: {
          difficulty: 'medium',
          focusAreas: ['consistency'],
          customContent: { quickSession: true }
        }
      });
    }
    
    return recommendations.sort((a, b) => a.priority - b.priority);
  }

  // Analyze skill performance from game sessions
  private static analyzeSkillPerformance(sessions: GameSession[]): { [key: string]: number } {
    const skillMap = {
      1: 'cognitive-restructuring',
      2: 'evidence-examination',
      3: 'problem-solving',
      4: 'cognitive-reframing',
      5: 'emotion-recognition',
      6: 'mindfulness'
    };
    
    const skillPerformance: { [key: string]: number } = {};
    
    Object.entries(skillMap).forEach(([gameId, skill]) => {
      const skillSessions = sessions.filter(s => s.gameId === parseInt(gameId));
      if (skillSessions.length > 0) {
        const avgScore = skillSessions.reduce((sum, session) => 
          sum + (session.score || 0), 0
        ) / skillSessions.length;
        skillPerformance[skill] = avgScore;
      } else {
        skillPerformance[skill] = 0;
      }
    });
    
    return skillPerformance;
  }

  // Calculate user engagement level
  private static calculateEngagementLevel(sessions: GameSession[]): number {
    if (sessions.length === 0) return 0;
    
    const recentSessions = sessions.slice(0, 7); // Last 7 sessions
    const completedSessions = recentSessions.filter(s => s.completed).length;
    const avgCompletionTime = recentSessions.reduce((sum, s) => {
      if (s.startTime && s.endTime) {
        return sum + (s.endTime.getTime() - s.startTime.getTime());
      }
      return sum;
    }, 0) / recentSessions.length;
    
    const completionRate = completedSessions / recentSessions.length;
    const timeEngagement = Math.min(avgCompletionTime / (5 * 60 * 1000), 1); // 5 minutes baseline
    
    return (completionRate + timeEngagement) / 2;
  }

  // Generate personalized recommendations
  static generateRecommendations(
    patterns: string[], 
    emotionalState: string, 
    skills: { [key: string]: number }
  ): string[] {
    const recommendations = [];
    
    // Pattern-based recommendations
    if (patterns.includes('catastrophizing')) {
      recommendations.push('Focus on reality testing exercises');
      recommendations.push('Practice the "best case, worst case, most likely" technique');
    }
    
    if (patterns.includes('all-or-nothing-thinking')) {
      recommendations.push('Work on seeing shades of gray');
      recommendations.push('Practice percentage-based thinking');
    }
    
    // Emotion-based recommendations
    if (emotionalState === 'anxious') {
      recommendations.push('Try mindfulness and breathing exercises');
      recommendations.push('Practice grounding techniques');
    }
    
    if (emotionalState === 'depressed') {
      recommendations.push('Focus on behavioral activation');
      recommendations.push('Challenge negative thought patterns');
    }
    
    // Skill-based recommendations
    const weakestSkill = Object.entries(skills).reduce((a, b) => 
      skills[a[0]] < skills[b[0]] ? a : b
    );
    
    if (weakestSkill[1] < 70) {
      recommendations.push(`Improve your ${weakestSkill[0].replace('-', ' ')} skills`);
    }
    
    return recommendations;
  }

  // Adaptive difficulty adjustment
  static adjustDifficulty(userHistory: UserGameData[], currentGame: number): {
    difficulty: string;
    modifications: any;
  } {
    const recentSessions = userHistory
      .filter(session => session.gameId === currentGame)
      .slice(-5); // Last 5 sessions
    
    if (recentSessions.length === 0) {
      return { difficulty: 'medium', modifications: {} };
    }
    
    const avgAccuracy = recentSessions.reduce((sum, session) => 
      sum + session.sessionData.accuracy, 0
    ) / recentSessions.length;
    
    const avgTime = recentSessions.reduce((sum, session) => 
      sum + session.sessionData.completionTime, 0
    ) / recentSessions.length;
    
    // Difficulty adjustment logic
    if (avgAccuracy > 0.9 && avgTime < 300000) { // 5 minutes
      return {
        difficulty: 'hard',
        modifications: {
          timeLimit: 0.8, // 20% less time
          complexityBoost: true,
          distractors: true
        }
      };
    } else if (avgAccuracy < 0.5 || avgTime > 600000) { // 10 minutes
      return {
        difficulty: 'easy',
        modifications: {
          hints: true,
          timeLimit: 1.5, // 50% more time
          simplifiedOptions: true
        }
      };
    }
    
    return { difficulty: 'medium', modifications: {} };
  }

  // Generate personalized insights
  static generateInsights(userHistory: UserGameData[]): {
    patterns: string[];
    improvements: string[];
    nextSteps: string[];
  } {
    // Analyze trends over time
    const recentAccuracy = userHistory.slice(-10).map(s => s.sessionData.accuracy);
    const trend = this.calculateTrend(recentAccuracy);
    
    const patterns = [];
    const improvements = [];
    const nextSteps = [];
    
    if (trend > 0.1) {
      improvements.push('Your accuracy has improved significantly over recent sessions');
    }
    
    if (trend < -0.1) {
      patterns.push('Performance has declined recently - consider taking breaks');
      nextSteps.push('Try easier difficulty settings temporarily');
    }
    
    // Skill-specific insights
    const skillProgress = this.analyzeSkillProgression(userHistory);
    Object.entries(skillProgress).forEach(([skill, progress]) => {
      if (progress > 20) {
        improvements.push(`Great progress in ${skill.replace('-', ' ')}`);
      }
    });
    
    return { patterns, improvements, nextSteps };
  }

  // Helper methods
  static calculateTrend(values: number[]): number {
    if (values.length < 2) return 0;
    
    const n = values.length;
    const sumX = n * (n + 1) / 2;
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = values.reduce((sum, val, i) => sum + val * (i + 1), 0);
    const sumX2 = n * (n + 1) * (2 * n + 1) / 6;
    
    return (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  }

  static analyzeSkillProgression(history: UserGameData[]): { [key: string]: number } {
    const skillMap = {
      1: 'cognitive-restructuring',
      2: 'evidence-examination',
      3: 'problem-solving', 
      4: 'cognitive-reframing',
      5: 'emotion-recognition',
      6: 'mindfulness'
    };
    
    const skillProgress = {};
    
    Object.entries(skillMap).forEach(([gameId, skill]) => {
      const sessions = history.filter(h => h.gameId === parseInt(gameId));
      if (sessions.length > 1) {
        const early = sessions.slice(0, Math.ceil(sessions.length / 2));
        const recent = sessions.slice(Math.floor(sessions.length / 2));
        
        const earlyAvg = early.reduce((sum, s) => sum + s.sessionData.accuracy, 0) / early.length;
        const recentAvg = recent.reduce((sum, s) => sum + s.sessionData.accuracy, 0) / recent.length;
        
        skillProgress[skill] = ((recentAvg - earlyAvg) * 100);
      }
    });
    
    return skillProgress;
  }
}