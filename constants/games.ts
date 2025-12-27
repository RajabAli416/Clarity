import { Game } from '@/types/game';
import { gameColors } from './designSystem';

export const GAMES: Game[] = [
  {
    id: 1,
    title: 'Thought Sorter',
    description: 'Sort thoughts into helpful and unhelpful categories to practice cognitive awareness',
    cbtTechnique: 'Cognitive Restructuring',
    difficulty: 'Beginner',
    duration: '5 min',
    icon: 'shuffle',
    color: gameColors.thoughtSorter.primary,
    gradient: gameColors.thoughtSorter.gradient,
    mechanics: [
      'Drag and drop thoughts into categories',
      'Real-time feedback on categorization',
      'Progressive difficulty with more complex thoughts'
    ],
    learningObjectives: [
      'Identify negative thought patterns',
      'Distinguish between helpful and unhelpful thinking',
      'Build awareness of cognitive biases'
    ]
  },
  {
    id: 2,
    title: 'Reality Detective',
    description: 'Investigate thoughts by finding evidence for and against them',
    cbtTechnique: 'Evidence Examination',
    difficulty: 'Intermediate',
    duration: '7 min',
    icon: 'target',
    color: gameColors.realityDetective.primary,
    gradient: gameColors.realityDetective.gradient,
    mechanics: [
      'Present evidence cards for different scenarios',
      'Balance scales showing evidence weight',
      'Detective mini-games with clues'
    ],
    learningObjectives: [
      'Practice evidence-based thinking',
      'Challenge catastrophic thoughts',
      'Develop balanced perspective'
    ]
  },
  {
    id: 3,
    title: 'Maze Navigator',
    description: 'Navigate through problem mazes using different CBT strategies',
    cbtTechnique: 'Problem Solving',
    difficulty: 'Beginner',
    duration: '6 min',
    icon: 'compass',
    color: gameColors.mazeNavigator.primary,
    gradient: gameColors.mazeNavigator.gradient,
    mechanics: [
      'Multiple solution paths through mazes',
      'Strategy cards unlock different routes',
      'Gentle pacing with clarity reflections instead of scoring'
    ],
    learningObjectives: [
      'Learn systematic problem-solving',
      'Practice breaking down complex problems',
      'Build confidence in decision-making'
    ]
  },
  {
    id: 4,
    title: 'Reframe Master',
    description: 'Transform negative thoughts into balanced, realistic ones',
    cbtTechnique: 'Cognitive Reframing',
    difficulty: 'Advanced',
    duration: '8 min',
    icon: 'lightbulb',
    color: gameColors.reframeMaster.primary,
    gradient: gameColors.reframeMaster.gradient,
    mechanics: [
      'Word puzzle mechanics for reframing',
      'Multiple choice alternative thoughts',
      'Story completion with positive outcomes'
    ],
    learningObjectives: [
      'Master thought reframing techniques',
      'Generate alternative perspectives',
      'Build positive thinking habits'
    ]
  },
  {
    id: 5,
    title: 'Emotion Bubbles',
    description: 'Pop emotion bubbles by tuning into feelings and sensing their triggers',
    cbtTechnique: 'Emotion Recognition',
    difficulty: 'Beginner',
    duration: '4 min',
    icon: 'heart',
    color: gameColors.emotionBubbles.primary,
    gradient: gameColors.emotionBubbles.gradient,
    mechanics: [
      'Bubble-popping with emotion labels',
      'Facial expression matching',
      'Emotion intensity sliders'
    ],
    learningObjectives: [
      'Improve emotional vocabulary',
      'Recognize emotion triggers',
      'Build emotional self-awareness'
    ]
  },
  {
    id: 6,
    title: 'Mindful Garden',
    description: 'Tend a virtual garden while practicing mindfulness techniques',
    cbtTechnique: 'Mindfulness',
    difficulty: 'All Levels',
    duration: '10 min',
    icon: 'brain2',
    color: gameColors.mindfulGarden.primary,
    gradient: gameColors.mindfulGarden.gradient,
    mechanics: [
      'Breathing exercises with visual feedback',
      'Garden growth based on mindfulness quality',
      'Guided meditation mini-sessions'
    ],
    learningObjectives: [
      'Practice present-moment awareness',
      'Learn breathing techniques',
      'Build mindfulness habits'
    ]
  }
];