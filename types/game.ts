export interface Game {
  id: number;
  title: string;
  description: string;
  cbtTechnique: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  duration: string;
  icon: string;
  color: string;
  gradient: string[];
  mechanics?: string[];
  learningObjectives?: string[];
}

export interface GameSession {
  id: string;
  gameId: number;
  userId: string;
  startTime: Date;
  endTime?: Date;
  score?: number;
  completed: boolean;
  data: any; // Game-specific data like choices, reaction times, etc.
}

export interface AIInsight {
  id: string;
  userId: string;
  type: 'pattern' | 'recommendation' | 'achievement';
  title: string;
  description: string;
  confidence: number;
  timestamp: Date;
  data: any;
}