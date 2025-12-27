// AI Service for communicating with Python Flask backend
import { GEMINI_API_KEY, AI_SERVICE_URL } from '@/constants/config';

const API_BASE_URL = `${AI_SERVICE_URL}/api`;

export interface OnboardingData {
  age: number;
  gender: string;
  concerns: string[];
  currentMood: number;
  stressLevel: number;
  sleepQuality: string;
  socialSupport: string;
  therapyExperience: string;
  goals: string[];
  weight: number;
  therapyGoal: string;
  physicalDistress: string;
  medications: string;
  professionalHelp: string;
  currentStress: number;
}

export interface AIInsights {
  profile_analysis: any;
  generated_at: string;
  confidence_score: number;
  game_analyses?: any[];
  last_updated?: string;
}

export interface GameAnalysis {
  performance_analysis: any;
  game_type: string;
  analyzed_at: string;
  confidence_score: number;
}

export interface RecommendedGame {
  gameId: string;
  reason: string;
  priority: number;
}

export interface AIRecommendations {
  nextGames: RecommendedGame[];
  suggestedFrequency: string;
  focusAreas: string[];
  progressTips: string[];
}

class AIService {
  private async makeRequest(endpoint: string, method: 'GET' | 'POST', data?: any) {
    try {
      // Create a timeout promise
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout')), 10000); // 10 second timeout
      });

      // Create the fetch promise
      const fetchPromise = fetch(`${API_BASE_URL}${endpoint}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: data ? JSON.stringify(data) : undefined,
      });

      // Race between fetch and timeout
      const response = await Promise.race([fetchPromise, timeoutPromise]) as Response;

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      // Only log as warning for network errors, not as errors
      if (error instanceof TypeError && error.message.includes('Network request failed')) {
        console.warn(`AI Service unavailable for ${endpoint}:`, error.message);
      } else {
        console.error(`AI Service error for ${endpoint}:`, error);
      }
      throw error;
    }
  }

  async processOnboarding(userId: string, onboardingData: OnboardingData): Promise<{
    success: boolean;
    aiInsights: AIInsights;
    recommendedGames: RecommendedGame[];
  }> {
    try {
      const result = await this.makeRequest('/onboarding', 'POST', {
        userId,
        onboardingData,
      });

      return result;
    } catch (error) {
      console.warn('AI service unavailable, using fallback data:', error);
      // Return fallback data if AI service is unavailable
      return {
        success: true,
        aiInsights: {
          profile_analysis: {
            patterns: ['General mental health support needed'],
            strengths: ['Motivated to improve'],
            recommendations: ['Start with basic CBT techniques'],
            goals: ['Build healthy habits'],
            risk_factors: ['Monitor stress levels'],
            frequency: 'Daily practice recommended'
          },
          generated_at: new Date().toISOString(),
          confidence_score: 0.7
        },
        recommendedGames: [
          { gameId: 1, reason: 'Good starting point for CBT', priority: 'high' },
          { gameId: 2, reason: 'Helpful for emotion regulation', priority: 'medium' }
        ]
      };
    }
  }

  async analyzeGameSession(
    userId: string, 
    gameType: string, 
    gameData: any
  ): Promise<{
    success: boolean;
    analysis: GameAnalysis;
    updatedInsights: AIInsights;
    recommendations: AIRecommendations;
  }> {
    try {
      const result = await this.makeRequest('/game-session', 'POST', {
        userId,
        gameType,
        gameData,
      });

      return result;
    } catch (error) {
      // Only log as warning for network errors
      if (error instanceof TypeError && error.message.includes('Network request failed')) {
        console.warn('AI service unavailable for game analysis, using fallback');
      } else {
        console.error('Error analyzing game session:', error);
      }
      // Return fallback analysis if AI service is unavailable
      return {
        success: true,
        analysis: {
          performance_analysis: {
            patterns: ['Consistent engagement'],
            strengths: ['Good focus'],
            improvements: ['Continue practicing'],
            recommendations: ['Try more challenging levels']
          },
          game_type: gameType,
          analyzed_at: new Date().toISOString(),
          confidence_score: 0.6
        },
        updatedInsights: {
          profile_analysis: {},
          generated_at: new Date().toISOString(),
          confidence_score: 0.6
        },
        recommendations: {
          nextGames: [],
          suggestedFrequency: 'Daily',
          focusAreas: ['Consistency'],
          progressTips: ['Keep practicing']
        }
      };
    }
  }

  async getUserInsights(userId: string): Promise<{
    success: boolean;
    insights: AIInsights;
    recommendedGames: RecommendedGame[];
  }> {
    try {
      const result = await this.makeRequest(`/user-insights/${userId}`, 'GET');
      return result;
    } catch (error) {
      // Only log as warning for network errors
      if (error instanceof TypeError && error.message.includes('Network request failed')) {
        console.warn('AI service unavailable for user insights, using fallback');
      } else {
        console.error('Error getting user insights:', error);
      }
      // Return fallback insights if AI service is unavailable
      return {
        success: true,
        insights: {
          profile_analysis: {},
          generated_at: new Date().toISOString(),
          confidence_score: 0.5
        },
        recommendedGames: []
      };
    }
  }

  async generateGameContent(
    gameType: string, 
    userId: string, 
    difficulty: string = 'medium',
    previousContent?: any[]
  ): Promise<{
    success: boolean;
    content: any[];
    metadata: any;
  }> {
    try {
      const result = await this.makeRequest('/generate-game-content', 'POST', {
        gameType,
        userId,
        difficulty,
        previousContent
      });
      return result;
    } catch (error) {
      console.warn('AI service unavailable for content generation, using fallback:', error);
      return {
        success: true,
        content: getFallbackGameContent(gameType, difficulty),
        metadata: { generated_at: new Date().toISOString(), fallback: true }
      };
    }
  }

  async assessGameResponse(
    gameType: string,
    userResponse: any,
    originalContent: any
  ): Promise<{
    success: boolean;
    assessment: any;
    feedback: string;
    score: number;
  }> {
    try {
      const result = await this.makeRequest('/assess-game-response', 'POST', {
        gameType,
        userResponse,
        originalContent
      });
      return result;
    } catch (error) {
      console.warn('AI service unavailable for assessment, using fallback:', error);
      return {
        success: true,
        assessment: getFallbackAssessment(gameType, userResponse),
        feedback: "I'm grateful for your thoughtful effort. Let's keep nurturing this clarity together.",
        score: 50
      };
    }
  }

  async checkAIServiceHealth(): Promise<boolean> {
    try {
      const result = await this.makeRequest('/health', 'GET');
      return result.status === 'healthy';
    } catch (error) {
      console.error('AI service health check failed:', error);
      return false;
    }
  }
}

// Fallback functions for when AI service is unavailable
function getFallbackGameContent(gameType: string, difficulty: string): any[] {
  const baseContent = {
    'thought-reframer': [
      {
        id: 1,
        negativeThought: "I always mess things up",
        difficulty: difficulty,
        category: "all-or-nothing thinking"
      },
      {
        id: 2,
        negativeThought: "Nobody likes me",
        difficulty: difficulty,
        category: "mind reading"
      },
      {
        id: 3,
        negativeThought: "I'm a complete failure",
        difficulty: difficulty,
        category: "labeling"
      }
    ],
    'thought-sorter': [
      {
        id: 1,
        text: "I can learn from this experience",
        correct: "helpful",
        explanation: "I'm sensing a growth mindset here—your mind is open to learning.",
        category: "growth mindset",
        cognitivePattern: "adaptive thinking"
      },
      {
        id: 2,
        text: "I always mess things up",
        correct: "unhelpful",
        explanation: "I'm noticing all-or-nothing energy; everyone has gentle missteps.",
        category: "all-or-nothing thinking",
        cognitivePattern: "cognitive distortion"
      },
      {
        id: 3,
        text: "This is challenging but I can handle it",
        correct: "helpful",
        explanation: "I can feel self-efficacy and grounded optimism in this thought.",
        category: "self-efficacy",
        cognitivePattern: "adaptive thinking"
      },
      {
        id: 4,
        text: "Nobody likes me",
        correct: "unhelpful",
        explanation: "This feels like mind reading; we can't truly know what everyone thinks.",
        category: "mind reading",
        cognitivePattern: "cognitive distortion"
      },
      {
        id: 5,
        text: "I'll do my best and see what happens",
        correct: "helpful",
        explanation: "This accepts uncertainty and celebrates effort, which keeps you flexible.",
        category: "acceptance",
        cognitivePattern: "adaptive thinking"
      },
      {
        id: 6,
        text: "I'm a complete failure",
        correct: "unhelpful",
        explanation: "This labels the whole self from one moment; one slip doesn't define you.",
        category: "labeling",
        cognitivePattern: "cognitive distortion"
      },
      {
        id: 7,
        text: "I can ask for help when I need it",
        correct: "helpful",
        explanation: "I'm noticing healthy self-awareness and a willingness to reach for support.",
        category: "help-seeking",
        cognitivePattern: "adaptive thinking"
      },
      {
        id: 8,
        text: "Everything always goes wrong for me",
        correct: "unhelpful",
        explanation: "This overgeneralizes; let's notice the moments that go well too.",
        category: "overgeneralization",
        cognitivePattern: "cognitive distortion"
      },
      {
        id: 9,
        text: "I can take this one step at a time",
        correct: "helpful",
        explanation: "Taking one step at a time invites calm problem-solving.",
        category: "problem-solving",
        cognitivePattern: "adaptive thinking"
      },
      {
        id: 10,
        text: "I should be perfect at everything",
        correct: "unhelpful",
        explanation: "This perfectionistic tone sets impossible rules—nobody needs to be perfect.",
        category: "perfectionism",
        cognitivePattern: "cognitive distortion"
      }
    ],
    'emotion-bubbles': [
      {
        id: 1,
        emotion: "anxiety",
        intensity: 7,
        trigger: "work presentation"
      },
      {
        id: 2,
        emotion: "joy",
        intensity: 6,
        trigger: "spending time with friends"
      }
    ]
  };
  
  return baseContent[gameType] || [];
}

function getFallbackAssessment(gameType: string, userResponse: any): any {
  return {
    accuracy: 0.7,
    strengths: ["You stayed curious and reflective"],
    improvements: ["Pause for a grounding breath before responding"],
    cognitive_patterns: ["Awareness is building each round"]
  };
}

export const aiService = new AIService();
