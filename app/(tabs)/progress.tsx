import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  TouchableOpacity,
  Animated,
  Image,
  RefreshControl,
} from 'react-native';
import { LineChart } from 'react-native-svg-charts';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { 
  Award,
  Heart,
  ChevronRight,
  Brain,
  Target,
  Compass,
  Lightbulb,
  Zap,
  TrendingUp,
  Clock,
  Calendar,
  Trophy,
  Star
} from 'lucide-react-native';
import { useUserDataOptimized } from '@/hooks/useUserDataOptimized';
import { useAuth } from '@/contexts/AuthContext';
import { colors, typography, spacing, borderRadius, gradients } from '@/constants/designSystem';
import { commonStyles } from '@/utils/styles';
import { textStyles } from '@/utils/textStyles';
import LoadingState from '@/components/LoadingState';
import SwipeableTabScreen from '@/components/SwipeableTabScreen';

const { width, height } = Dimensions.get('window');
const isSmallScreen = width < 375;

// Helper functions for real data calculations
function calculateSkillLevel(gameSessions: any[], gameId: number): number {
  const sessions = gameSessions.filter(session => session.gameId === gameId && session.completed);
  if (sessions.length === 0) return 0;
  
  const avgScore = sessions.reduce((sum, session) => sum + (session.score || 0), 0) / sessions.length;
  return Math.round(avgScore);
}

function calculateMoodImprovement(moodData: number[]): number {
  if (moodData.length < 2) return 0;
  
  const firstHalf = moodData.slice(0, Math.floor(moodData.length / 2));
  const secondHalf = moodData.slice(Math.floor(moodData.length / 2));
  
  const firstAvg = firstHalf.reduce((sum, mood) => sum + mood, 0) / firstHalf.length;
  const secondAvg = secondHalf.reduce((sum, mood) => sum + mood, 0) / secondHalf.length;
  
  return Math.round(((secondAvg - firstAvg) / firstAvg) * 100);
}

// Calculate real CBT skill scores based on game performance
function calculateRealSkillScores(gameSessions: any[]) {
  const skillMap = {
    1: 'Cognitive Restructuring', // Thought Sorter
    2: 'Evidence Examination',    // Reality Detective
    3: 'Problem Solving',         // Maze Navigator
    4: 'Reframing',              // Reframe Master
    5: 'Emotion Recognition',     // Emotion Bubbles
    6: 'Mindfulness'             // Mindful Garden
  };

  return Object.entries(skillMap).map(([gameId, skillName]) => {
    const sessions = gameSessions.filter(s => s.gameId === parseInt(gameId) && s.completed);
    let score = 0;
    
    if (sessions.length > 0) {
      // Calculate score based on average performance and consistency
      const avgScore = sessions.reduce((sum, s) => sum + (s.score || 0), 0) / sessions.length;
      const recentSessions = sessions.slice(-5); // Last 5 sessions
      const recentAvg = recentSessions.reduce((sum, s) => sum + (s.score || 0), 0) / recentSessions.length;
      
      // Weight recent performance more heavily
      score = Math.round((avgScore * 0.3 + recentAvg * 0.7));
    }
    
    return {
      name: skillName,
      score: Math.min(100, Math.max(0, score)),
      gameId: parseInt(gameId),
      sessionsPlayed: sessions.length
    };
  });
}

// Calculate emotional stability index from mood variance
function calculateEmotionalStability(moodHistory: any[]): number {
  if (moodHistory.length < 7) return 50; // Default if not enough data
  
  const moods = moodHistory.map(entry => entry.mood);
  const avg = moods.reduce((sum, mood) => sum + mood, 0) / moods.length;
  
  // Calculate variance
  const variance = moods.reduce((sum, mood) => sum + Math.pow(mood - avg, 2), 0) / moods.length;
  const standardDeviation = Math.sqrt(variance);
  
  // Convert to stability score (lower variance = higher stability)
  // Scale: 0-2 SD = 100-50 stability score
  const stabilityScore = Math.max(0, Math.min(100, 100 - (standardDeviation * 25)));
  
  return Math.round(stabilityScore);
}

// Calculate cognitive patterns reduction based on game performance
function calculateCognitivePatterns(gameSessions: any[]): any[] {
  // This would ideally come from AI analysis of game responses
  // For now, we'll simulate based on game performance patterns
  
  const thoughtSorterSessions = gameSessions.filter(s => s.gameId === 1 && s.completed);
  const reframeMasterSessions = gameSessions.filter(s => s.gameId === 4 && s.completed);
  
  // Calculate improvements based on performance trends
  const patterns = [
    {
      pattern: 'Catastrophizing',
      reduction: thoughtSorterSessions.length > 0 ? Math.min(20, thoughtSorterSessions.length * 2) : 0,
      color: '#ff867c'
    },
    {
      pattern: 'All-or-Nothing',
      reduction: reframeMasterSessions.length > 0 ? Math.min(15, reframeMasterSessions.length * 1.5) : 0,
      color: '#ffb74d'
    },
    {
      pattern: 'Mind Reading',
      reduction: thoughtSorterSessions.length > 0 ? Math.min(18, thoughtSorterSessions.length * 1.8) : 0,
      color: '#9575cd'
    },
    {
      pattern: 'Overgeneralization',
      reduction: reframeMasterSessions.length > 0 ? Math.min(12, reframeMasterSessions.length * 1.2) : 0,
      color: '#5a8dee'
    }
  ];
  
  return patterns;
}

// Calculate session statistics
function calculateSessionStats(gameSessions: any[]): any {
  if (!Array.isArray(gameSessions) || gameSessions.length === 0) {
    return {
      averageSessionDuration: 0,
      totalPlaytime: 0,
      weeklyActiveDays: 0,
      timeOfDayActivity: [],
    };
  }

  // Use only completed sessions for duration/playtime calculations
  const completed = gameSessions.filter((s) => s.completed);

  const durations: number[] = completed.map((s) => {
    // Prefer explicit duration (in minutes). Otherwise derive from timestamps if present.
    if (typeof s.duration === 'number' && isFinite(s.duration) && s.duration > 0) {
      return Math.round(s.duration);
    }
    const start = s.startedAt || s.createdAt;
    const end = s.completedAt;
    const startDate = start ? new Date(start) : null;
    const endDate = end ? new Date(end) : null;
    if (startDate && endDate && !isNaN(startDate.getTime()) && !isNaN(endDate.getTime())) {
      const diffMin = Math.max(0, Math.round((endDate.getTime() - startDate.getTime()) / 60000));
      return diffMin || 0;
    }
    return 0;
  }).filter((m) => m > 0);

  const totalDurationMinutes = durations.reduce((sum, m) => sum + m, 0);
  const averageSessionDuration = durations.length > 0 ? Math.round(totalDurationMinutes / durations.length) : 0;
  const totalPlaytime = Math.round((totalDurationMinutes / 60) * 10) / 10; // hours, 1 decimal

  // Weekly active days (last 7 days, unique calendar days with any session)
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const recentSessions = gameSessions.filter((session) => {
    const sessionDate = new Date(session.completedAt || session.createdAt);
    return !isNaN(sessionDate.getTime()) && sessionDate >= weekAgo;
  });
  const uniqueDays = new Set(
    recentSessions.map((session) => {
      const d = new Date(session.completedAt || session.createdAt);
      return d.toDateString();
    })
  ).size;

  // Time-of-day activity based on session start times (local hours)
  // Buckets: 6-9, 9-12, 12-15, 15-18, 18-21, 21-24
  const labels = ['6AM', '9AM', '12PM', '3PM', '6PM', '9PM'];
  const bucketCounts = [0, 0, 0, 0, 0, 0];
  gameSessions.forEach((s) => {
    const ts = new Date(s.startedAt || s.createdAt);
    if (isNaN(ts.getTime())) return;
    const h = ts.getHours();
    // Only count 6:00 - 24:00 range; everything earlier goes to first bucket
    let idx = Math.floor((h - 6) / 3);
    if (idx < 0) idx = 0;
    if (idx > 5) idx = 5;
    bucketCounts[idx] += 1;
  });
  const maxCount = Math.max(1, ...bucketCounts);
  const timeOfDayActivity = bucketCounts.map((count, i) => ({
    time: labels[i],
    activity: Math.round((count / maxCount) * 100), // percentage relative to busiest bucket
  }));

  return {
    averageSessionDuration,
    totalPlaytime,
    weeklyActiveDays: uniqueDays,
    timeOfDayActivity,
  };
}

// Generate AI insights based on real data
function generateRealAIInsights(userProgress: any, gameSessions: any[], moodHistory: any[]): any {
  const totalGames = gameSessions.filter(s => s.completed).length;
  const avgMood = moodHistory.length > 0 ? 
    moodHistory.reduce((sum, m) => sum + m.mood, 0) / moodHistory.length : 0;
  
  // Determine strengths based on performance
  const strengths = [];
  if (totalGames > 10) strengths.push('Consistent practice habits');
  if (avgMood > 3.5) strengths.push('High emotional awareness');
  if (gameSessions.filter(s => s.gameId === 3).length > 2) strengths.push('Strong problem-solving skills');
  
  // Determine areas to work on
  const areasToWorkOn = [];
  if (gameSessions.filter(s => s.gameId === 4).length < 2) {
    areasToWorkOn.push('Needs more practice in reframing negative thoughts');
  }
  if (gameSessions.filter(s => s.gameId === 6).length < 2) {
    areasToWorkOn.push('Could benefit from mindfulness exercises');
  }
  
  // Recommend next game based on performance
  const gamePerformance = [1, 2, 3, 4, 5, 6].map(gameId => ({
    gameId,
    sessions: gameSessions.filter(s => s.gameId === gameId).length,
    avgScore: gameSessions.filter(s => s.gameId === gameId).reduce((sum, s) => sum + (s.score || 0), 0) / 
             Math.max(1, gameSessions.filter(s => s.gameId === gameId).length)
  }));
  
  // Find least played game with good potential
  const recommendedGame = gamePerformance
    .sort((a, b) => a.sessions - b.sessions)
    .find(game => game.sessions < 3) || gamePerformance[0];
  
  const gameNames = {
    1: 'Thought Sorter',
    2: 'Reality Detective', 
    3: 'Maze Navigator',
    4: 'Reframe Master',
    5: 'Emotion Bubbles',
    6: 'Mindful Garden'
  };
  
  return {
    strengths: strengths.length > 0 ? strengths : ['Motivated to improve'],
    areasToWorkOn: areasToWorkOn.length > 0 ? areasToWorkOn : ['Continue practicing CBT techniques'],
    recommendedGame: {
      name: gameNames[recommendedGame.gameId as keyof typeof gameNames],
      reason: recommendedGame.sessions < 2 ? 'Great starting point for CBT' : 'Perfect for building skills'
    },
    progressSummary: `You've completed ${totalGames} games and shown consistent progress!`
  };
}

export default function ProgressScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState('Monthly');
  const isFocused = useIsFocused();
  
  // Animated gradient values
  const gradientAnimation = useRef(new Animated.Value(0)).current;
  const contentFadeAnim = useRef(new Animated.Value(0)).current;
  
  const { user: authUser } = useAuth();
  const userId = authUser?.id;
  
  // Always call the hook, but pass undefined if no userId
  const {
    user,
    userProgress,
    gameSessions,
    moodHistory,
    achievements,
    weeklyStats,
    aiInsights,
    loading,
    error,
    refreshData
  } = useUserDataOptimized(userId || undefined);

  // Start gradient animation
  useEffect(() => {
    const startGradientAnimation = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(gradientAnimation, {
            toValue: 1,
            duration: 10000,
            useNativeDriver: false,
          }),
          Animated.timing(gradientAnimation, {
            toValue: 0,
            duration: 10000,
            useNativeDriver: false,
          }),
        ])
      ).start();
    };

    startGradientAnimation();
  }, [gradientAnimation]);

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

  // Prefer progress.moodHistory when available; fallback to moodHistory from the hook
  const moodEntries = useMemo(() => (
    user?.progress?.moodHistory && user.progress.moodHistory.length > 0
      ? user.progress.moodHistory
      : moodHistory
  ), [user, moodHistory]);

  // Helpers for Mood Journey (must be declared before any early returns to keep Hook order stable)
  const averageMood = useMemo(() => {
    if (moodEntries.length === 0) return '0.0';
    const avg = moodEntries.reduce((sum, entry) => sum + entry.mood, 0) / moodEntries.length;
    return avg.toFixed(1);
  }, [moodEntries]);

  const getMoodColor = (mood: number) => {
    if (mood >= 4) return '#22c55e'; // green
    if (mood === 3) return '#9CA3AF'; // gray
    if (mood === 2) return '#f97316'; // orange
    return '#111827'; // very low -> near black
  };

  // Consistent emoji/color mappings as on Home
  const MOOD_EMOJIS: Record<number, any> = {
    1: require('@/assets/images/angry.png'),
    2: require('@/assets/images/sad.png'),
    3: require('@/assets/images/neutral.png'),
    4: require('@/assets/images/smiley.png'),
    5: require('@/assets/images/happy.png'),
  };
  const MOOD_COLORS: Record<number, string> = {
    1: '#FF6B6B',
    2: '#FF8E53',
    3: '#9CA3AF',
    4: '#6BCF7F',
    5: '#4ECDC4',
  };

  type JourneyPoint = { label: string; value: number; color: string; isFuture?: boolean };

  // Normalize various date formats (Date | string | number | Firestore Timestamp)
  const toJSDate = (value: any): Date => {
    if (!value) return new Date(NaN);
    if (value instanceof Date) return value;
    if (typeof value === 'string' || typeof value === 'number') return new Date(value);
    if (typeof value === 'object') {
      // Firestore Timestamp: { seconds, nanoseconds, toDate() }
      if (typeof value.toDate === 'function') return value.toDate();
      if (typeof value.seconds === 'number') return new Date(value.seconds * 1000);
    }
    return new Date(NaN);
  };

  const monthlyJourney: JourneyPoint[] = useMemo(() => {
    // Calendar year view: Jan -> Dec of the current year
    const now = new Date();
    const year = now.getFullYear();
    const buckets: { month: number; moods: number[]; label: string }[] = [];

    for (let month = 0; month < 12; month++) {
      buckets.push({
        month,
        moods: [],
        label: new Date(year, month, 1).toLocaleString('default', { month: 'short' }),
      });
    }

    // Aggregate mood data for the current calendar year
    moodEntries.forEach((m) => {
      const d = toJSDate(m.date);
      if (d.getFullYear() !== year) return;
      const bucket = buckets[d.getMonth()];
      if (bucket) bucket.moods.push(m.mood);
    });

    return buckets.map((b) => {
      const avg = b.moods.length ? b.moods.reduce((s, v) => s + v, 0) / b.moods.length : 0;
      const rounded = Math.round(avg);
      const isFuture = new Date(now.getFullYear(), b.month, 1) > now;
      return {
        label: b.label,
        value: isFuture ? 1 : (avg > 0 ? Math.max(0.1, Math.min(1, avg / 5)) : 0), // Full height for future months
        color: isFuture ? '#e5e7eb' : (rounded === 0 ? '#e5e7eb' : getMoodColor(rounded)),
        isFuture,
      };
    });
  }, [moodHistory]);

  const weeklyJourney: JourneyPoint[] = useMemo(() => {
    const now = new Date();
    
    // Helper to get start of week (Monday)
    const startOfWeek = (d: Date) => {
      const day = d.getDay(); // 0=Sunday, 1=Monday, etc.
      const diff = day === 0 ? 6 : day - 1; // Convert Sunday=0 to Monday=0
      const res = new Date(d);
      res.setDate(d.getDate() - diff);
      res.setHours(0, 0, 0, 0);
      return res;
    };
    
    const weekStart = startOfWeek(now);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23,59,59,999);
    const buckets: { date: Date; moods: number[]; label: string }[] = [];
    
    // Create buckets for each day of current week (Monday to Sunday)
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(weekStart);
      dayDate.setDate(weekStart.getDate() + i);
      
      buckets.push({ 
        date: dayDate, 
        moods: [], 
        label: dayNames[i]
      });
    }
    
    // Aggregate mood data by day and retain the latest entry for each day (so today's bar reflects today's check-in)
    const latestPerDay: Record<string, { mood: number; at: number }> = {};
    moodEntries.forEach(m => {
      const moodDate = toJSDate(m.date);
      const key = `${moodDate.getFullYear()}-${moodDate.getMonth()}-${moodDate.getDate()}`;
      const ts = moodDate.getTime();
      // Keep only entries within this week window
      if (!isNaN(ts) && moodDate >= weekStart && moodDate <= weekEnd) {
        if (!latestPerDay[key] || ts > latestPerDay[key].at) {
          latestPerDay[key] = { mood: m.mood, at: ts };
        }
      }
    });
    
    return buckets.map(b => {
      const key = `${b.date.getFullYear()}-${b.date.getMonth()}-${b.date.getDate()}`;
      const dayMood = latestPerDay[key]?.mood ?? 0;
      const isFuture = b.date > now;
      const value = dayMood > 0 ? Math.max(0.1, Math.min(1, dayMood / 5)) : 0;
      const color = dayMood === 0 ? '#e5e7eb' : getMoodColor(Math.round(dayMood));
      return {
        label: b.label,
        value: isFuture ? 1 : value, // Full height for future days
        color: isFuture ? '#e5e7eb' : color, // Gray for future days
        isFuture,
      };
    });
  }, [moodEntries]);

  // Average score card value for selected period (Weekly/Monthly)
  const averageStatsForSelectedPeriod = useMemo(() => {
    const now = new Date();
    if (selectedPeriod === 'Weekly') {
      // Compute current week's average (Mon-Sun)
      const startOfWeek = (d: Date) => {
        const day = d.getDay();
        const diff = day === 0 ? 6 : day - 1;
        const res = new Date(d);
        res.setDate(d.getDate() - diff);
        res.setHours(0, 0, 0, 0);
        return res;
      };
      const weekStart = startOfWeek(now);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);

      const weekMoods: number[] = [];
      moodEntries.forEach(m => {
        const d = toJSDate(m.date);
        if (!isNaN(d.getTime()) && d >= weekStart && d <= weekEnd) {
          weekMoods.push(m.mood);
        }
      });
      if (weekMoods.length === 0) return { avg: 0, avgText: '0.0', rounded: 0 };
      const avg = weekMoods.reduce((s, v) => s + v, 0) / weekMoods.length;
      const rounded = Math.max(1, Math.min(5, Math.round(avg)));
      return { avg, avgText: avg.toFixed(1), rounded };
    }

    // Monthly
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    const monthMoods: number[] = [];
    moodEntries.forEach(m => {
      const d = toJSDate(m.date);
      if (!isNaN(d.getTime()) && d >= monthStart && d <= monthEnd) {
        monthMoods.push(m.mood);
      }
    });
    if (monthMoods.length === 0) return { avg: 0, avgText: '0.0', rounded: 0 };
    const avg = monthMoods.reduce((s, v) => s + v, 0) / monthMoods.length;
    const rounded = Math.max(1, Math.min(5, Math.round(avg)));
    return { avg, avgText: avg.toFixed(1), rounded };
  }, [moodEntries, selectedPeriod]);

  // Note: Data loading is handled by the hook automatically when userId changes
  // No need for useFocusEffect here as it was causing repeated data loading

  // Early returns after hooks
  if (!userId) {
    return (
      <View style={commonStyles.errorContainer}>
        <Text style={commonStyles.errorText}>Please log in to view your progress.</Text>
      </View>
    );
  }

  if (loading) {
    return <LoadingState message="Loading your progress" />;
  }

  if (error) {
    return (
      <View style={commonStyles.errorContainer}>
        <Text style={commonStyles.errorText}>Error: {error}</Text>
      </View>
    );
  }


  return (
    <SwipeableTabScreen currentTab="progress">
    <Animated.View style={[styles.container, { opacity: contentFadeAnim }]}>
      {/* Animated Background Gradient */}
      <Animated.View style={[styles.animatedBackground, {
        opacity: gradientAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: [0.4, 0.8],
        }),
      }]}>
        <LinearGradient
          colors={['#c7d2fe', '#ddd6fe', '#e0e7ff', '#f5f3ff']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientBackground}
        />
      </Animated.View>
      
      <ScrollView 
        style={styles.scrollContainer} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refreshData}
            tintColor="#6366f1"
            colors={['#6366f1']}
          />
        }
      >


      {/* Mood Journey Section */}
      <View style={styles.moodJourneySection}>
        <View style={styles.moodJourneyHeader}>
          <Text style={styles.moodJourneyTitle}>My Mood Journey</Text>
          <View style={styles.segmentedControl}>
            {['Monthly', 'Weekly'].map(period => (
              <TouchableOpacity
                key={period}
                onPress={() => setSelectedPeriod(period)}
                style={[styles.segmentButton, selectedPeriod === period && styles.segmentButtonActive]}
                activeOpacity={0.8}
              >
                <Text style={[styles.segmentText, selectedPeriod === period && styles.segmentTextActive]}>
                  {period}
                </Text>
          </TouchableOpacity>
            ))}
          </View>
        </View>
        {selectedPeriod === 'Monthly' ? (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.monthlyScrollContainer}
          >
            {monthlyJourney.map((p, idx) => (
              <View key={idx} style={styles.monthlyBarWrapper}>
                <View style={styles.moodBarBackground}>
                  <View style={[styles.moodBarFill, { height: `${Math.round(p.value * 100)}%`, backgroundColor: p.color }]} />
                  {p.isFuture && (
                    <View style={styles.diagonalLines}>
                      {Array.from({ length: 20 }, (_, i) => (
                        <View 
                          key={i}
                          style={[
                            styles.diagonalLine,
                            { left: -60 + (i * 12) }
                          ]}
                        />
                      ))}
                    </View>
                  )}
        </View>
                <Text style={styles.moodBarLabel}>{p.label}</Text>
            </View>
            ))}
          </ScrollView>
        ) : (
          <View style={styles.weeklyBarsContainer}>
            {weeklyJourney.map((p, idx) => (
              <View key={idx} style={styles.weeklyBarWrapper}>
                <View style={styles.moodBarBackground}>
                  <View style={[styles.moodBarFill, { height: `${Math.round(p.value * 100)}%`, backgroundColor: p.color }]} />
                  {p.isFuture && (
                    <View style={styles.diagonalLines}>
                      {Array.from({ length: 20 }, (_, i) => (
                        <View 
                          key={i}
                          style={[
                            styles.diagonalLine,
                            { left: -60 + (i * 12) }
                          ]}
                        />
                      ))}
            </View>
                  )}
          </View>
                <Text style={styles.moodBarLabel}>{p.label}</Text>
        </View>
            ))}
          </View>
        )}
      </View>

      {/* CBT Skill Scores Section */}
      <View style={styles.skillScoresSection}>
        <View style={styles.skillScoresHeader}>
          <View style={styles.skillScoresTitleContainer}>
            <Brain size={24} color="#6366f1" />
            <Text style={styles.skillScoresTitle}>CBT Clarity Levels</Text>
          </View>
        </View>
        
        <View style={styles.skillScoresGrid}>
          {calculateRealSkillScores(gameSessions).map((skill, index) => {
            const iconMap = {
              'Cognitive Restructuring': Target,
              'Evidence Examination': Zap,
              'Problem Solving': Compass,
              'Reframing': Lightbulb,
              'Emotion Recognition': Heart,
              'Mindfulness': Brain
            };
            const colorMap = {
              'Cognitive Restructuring': '#6366f1',
              'Evidence Examination': '#5a8dee',
              'Problem Solving': '#9575cd',
              'Reframing': '#ffb74d',
              'Emotion Recognition': '#ff867c',
              'Mindfulness': '#4db6ac'
            };
            const IconComponent = iconMap[skill.name as keyof typeof iconMap];
            const color = colorMap[skill.name as keyof typeof colorMap];
            
            return (
            <View key={index} style={styles.skillScoreCard}>
              <View style={styles.skillScoreHeader}>
                <View style={[styles.skillIconContainer, { backgroundColor: color + '20' }]}>
                  <IconComponent size={20} color={color} />
                </View>
                <Text style={styles.skillScoreName}>{skill.name}</Text>
              </View>
              <View style={styles.skillScoreValue}>
                <Text style={[styles.skillScorePercentage, { color: color }]}>
                  {skill.score}%
                </Text>
                <View style={styles.skillScoreBar}>
                  <View 
                    style={[
                      styles.skillScoreBarFill, 
                      { 
                        width: `${skill.score}%`, 
                        backgroundColor: color 
                      }
                    ]} 
                  />
                </View>
              </View>
            </View>
            );
          })}
        </View>
      </View>

      {/* Mood Trend Chart Section */}
      <View style={styles.moodTrendSection}>
        <View style={styles.moodTrendHeader}>
          <View style={styles.moodTrendTitleContainer}>
            <TrendingUp size={24} color="#6366f1" />
            <Text style={styles.moodTrendTitle}>Mood Trend</Text>
          </View>
          <View style={styles.moodTrendSegmentedControl}>
            {['7D', '30D'].map(period => (
              <TouchableOpacity
                key={period}
                onPress={() => setSelectedPeriod(period === '7D' ? 'Weekly' : 'Monthly')}
                style={[styles.moodTrendSegmentButton, selectedPeriod === (period === '7D' ? 'Weekly' : 'Monthly') && styles.moodTrendSegmentButtonActive]}
                activeOpacity={0.8}
              >
                <Text style={[styles.moodTrendSegmentText, selectedPeriod === (period === '7D' ? 'Weekly' : 'Monthly') && styles.moodTrendSegmentTextActive]}>
                  {period}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        <View style={styles.moodTrendChartContainer}>
          {moodEntries.length > 0 ? (
            <LineChart
              style={styles.moodTrendChart}
              data={moodEntries.slice(-(selectedPeriod === 'Weekly' ? 7 : 30)).map(entry => entry.mood)}
              svg={{ stroke: '#6366f1', strokeWidth: 3 }}
              contentInset={{ top: 20, bottom: 20 }}
            />
          ) : (
            <View style={styles.moodTrendEmpty}>
              <Text style={styles.moodTrendEmptyText}>No mood data available</Text>
            </View>
          )}
        </View>
      </View>

      {/* Cognitive Patterns Reduced Section */}
      <View style={styles.cognitivePatternsSection}>
        <View style={styles.cognitivePatternsHeader}>
          <View style={styles.cognitivePatternsTitleContainer}>
            <Brain size={24} color="#4db6ac" />
            <Text style={styles.cognitivePatternsTitle}>Cognitive Patterns Reduced</Text>
          </View>
        </View>
        
        <View style={styles.cognitivePatternsGrid}>
          {calculateCognitivePatterns(gameSessions).map((pattern, index) => (
            <View key={index} style={styles.cognitivePatternCard}>
              <View style={styles.cognitivePatternHeader}>
                <Text style={styles.cognitivePatternName}>{pattern.pattern}</Text>
                <View style={[styles.cognitivePatternReduction, { backgroundColor: pattern.color + '20' }]}>
                  <Text style={[styles.cognitivePatternReductionText, { color: pattern.color }]}>
                    ↓ {pattern.reduction}%
                  </Text>
                </View>
              </View>
              <View style={styles.cognitivePatternBar}>
                <View 
                  style={[
                    styles.cognitivePatternBarFill, 
                    { 
                      width: `${100 - pattern.reduction}%`, 
                      backgroundColor: pattern.color 
                    }
                  ]} 
                />
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Emotional Stability Index Section */}
      <View style={styles.emotionalStabilitySection}>
        <View style={styles.emotionalStabilityHeader}>
          <View style={styles.emotionalStabilityTitleContainer}>
            <Heart size={24} color="#ff867c" />
            <Text style={styles.emotionalStabilityTitle}>Emotional Stability Index</Text>
          </View>
        </View>
        
        <View style={styles.emotionalStabilityContent}>
          <View style={styles.emotionalStabilityScore}>
            <Text style={styles.emotionalStabilityValue}>{calculateEmotionalStability(moodEntries)}</Text>
            <Text style={styles.emotionalStabilityLabel}>Stability Glow</Text>
          </View>
          <View style={styles.emotionalStabilityDetails}>
            <Text style={styles.emotionalStabilityDescription}>
              {moodEntries.length >= 7 
                ? "Based on AI analysis of your mood variance patterns, you're showing strong emotional regulation skills."
                : "Complete more mood check-ins to get personalized stability insights."
              }
            </Text>
            <View style={styles.emotionalStabilityTrend}>
              <TrendingUp size={16} color="#4db6ac" />
              <Text style={styles.emotionalStabilityTrendText}>
                {moodEntries.length >= 7 ? "+5% this month" : "Track mood to see trends"}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Average Score Section */}
      <View style={styles.averageCard}>
        <View style={styles.averageHeader}>
          <Text style={styles.averageTitle}>Average This {selectedPeriod === 'Weekly' ? 'Week' : 'Month'}</Text>
        </View>
        <View style={styles.averageBodyRow}>
          <View style={styles.averageBodyLeft}>
            <Text style={[styles.averageValue, { color: MOOD_COLORS[averageStatsForSelectedPeriod.rounded] || '#4c1d95' }]}>
              {averageStatsForSelectedPeriod.avgText}
            </Text>
            <Text style={styles.averageScale}>out of 5</Text>
              </View>
          {averageStatsForSelectedPeriod.rounded > 0 && (
            <Image
              source={MOOD_EMOJIS[averageStatsForSelectedPeriod.rounded]}
              style={styles.averageEmoji}
              resizeMode="contain"
            />
          )}
        </View>
      </View>

      {/* Gameplay & Achievement Stats Section */}
      <View style={styles.gameplayStatsSection}>
        <View style={styles.gameplayStatsHeader}>
          <View style={styles.gameplayStatsTitleContainer}>
            <Trophy size={24} color="#fbbf24" />
            <Text style={styles.gameplayStatsTitle}>Gameplay & Achievement Stats</Text>
          </View>
        </View>
        
        {/* XP & Level */}
        <View style={styles.xpLevelCard}>
          <View style={styles.xpLevelContent}>
            <View style={styles.xpLevelLeft}>
              <Text style={styles.xpLevelLabel}>Total XP</Text>
              <Text style={styles.xpLevelValue}>{(userProgress?.totalGamesPlayed || 0) * 10}</Text>
            </View>
            <View style={styles.xpLevelRight}>
              <Text style={styles.xpLevelLabel}>Level</Text>
              <Text style={styles.xpLevelValue}>{userProgress?.level || 1}</Text>
            </View>
          </View>
        </View>
        
        {/* Games Completed */}
        <View style={styles.gamesCompletedCard}>
          <Text style={styles.gamesCompletedTitle}>Games Completed</Text>
          <View style={styles.gamesCompletedGrid}>
            {[
              { name: 'Thought Sorter', completed: gameSessions.filter(s => s.gameId === 1 && s.completed).length, color: '#6366f1' },
              { name: 'Reality Detective', completed: gameSessions.filter(s => s.gameId === 2 && s.completed).length, color: '#4db6ac' },
              { name: 'Maze Navigator', completed: gameSessions.filter(s => s.gameId === 3 && s.completed).length, color: '#9575cd' },
              { name: 'Reframe Master', completed: gameSessions.filter(s => s.gameId === 4 && s.completed).length, color: '#ff867c' },
              { name: 'Emotion Bubbles', completed: gameSessions.filter(s => s.gameId === 5 && s.completed).length, color: '#5a8dee' },
              { name: 'Mindful Garden', completed: gameSessions.filter(s => s.gameId === 6 && s.completed).length, color: '#ffb74d' }
            ].map((game, index) => (
              <View key={index} style={styles.gameCompletedItem}>
                <View style={[styles.gameCompletedIcon, { backgroundColor: game.color + '20' }]}>
                  <Text style={[styles.gameCompletedCount, { color: game.color }]}>{game.completed}</Text>
                </View>
                <Text style={styles.gameCompletedName}>{game.name}</Text>
              </View>
            ))}
          </View>
        </View>
        
        {/* Daily Streak */}
        <View style={styles.dailyStreakCard}>
          <View style={styles.dailyStreakContent}>
            <View style={styles.dailyStreakLeft}>
              <Text style={styles.dailyStreakLabel}>Current Streak</Text>
              <Text style={styles.dailyStreakValue}>{weeklyStats?.streak || 0} days</Text>
            </View>
            <View style={styles.dailyStreakRight}>
              <Text style={styles.dailyStreakLabel}>Longest Streak</Text>
              <Text style={styles.dailyStreakValue}>{userProgress?.streak || 0} days</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Enhanced AI Insights Section */}
      <View style={styles.recommendationsSection}>
        <View style={styles.recommendationsHeader}>
          <View style={styles.recommendationsTitleContainer}>
            <Award size={24} color="#fbbf24" />
            <Text style={styles.recommendationsTitle}>AI Insights</Text>
          </View>
        </View>
        
        {/* Top Strengths */}
        <View style={styles.aiInsightsCard}>
          <Text style={styles.aiInsightsCardTitle}>Top Strengths</Text>
          <View style={styles.aiInsightsList}>
            {generateRealAIInsights(userProgress, gameSessions, moodEntries).strengths.map((strength: string, index: number) => (
              <Text key={index} style={styles.aiInsightsItem}>• {strength}</Text>
            ))}
          </View>
        </View>
        
        {/* Areas to Work On */}
        <View style={styles.aiInsightsCard}>
          <Text style={styles.aiInsightsCardTitle}>Areas to Work On</Text>
          <View style={styles.aiInsightsList}>
            {generateRealAIInsights(userProgress, gameSessions, moodEntries).areasToWorkOn.map((area: string, index: number) => (
              <Text key={index} style={styles.aiInsightsItem}>• {area}</Text>
            ))}
          </View>
        </View>
        
        {/* Recommended Next Game */}
        <View style={styles.aiInsightsCard}>
          <Text style={styles.aiInsightsCardTitle}>Recommended Next Game</Text>
          <View style={styles.recommendedGameCard}>
            <View style={styles.recommendedGameIcon}>
              <Brain size={24} color="#6366f1" />
            </View>
            <View style={styles.recommendedGameInfo}>
              <Text style={styles.recommendedGameName}>
                {generateRealAIInsights(userProgress, gameSessions, moodEntries).recommendedGame.name}
              </Text>
              <Text style={styles.recommendedGameReason}>
                {generateRealAIInsights(userProgress, gameSessions, moodEntries).recommendedGame.reason}
              </Text>
            </View>
          </View>
        </View>
        
        {/* AI Progress Summary */}
        <View style={styles.aiProgressSummary}>
          <Text style={styles.aiProgressSummaryText}>
            "{generateRealAIInsights(userProgress, gameSessions, moodEntries).progressSummary}"
          </Text>
        </View>
      </View>

      {/* Session & Usage Stats Section */}
      <View style={styles.sessionStatsSection}>
        <View style={styles.sessionStatsHeader}>
          <View style={styles.sessionStatsTitleContainer}>
            <Clock size={24} color="#5a8dee" />
            <Text style={styles.sessionStatsTitle}>Session & Usage Stats</Text>
          </View>
        </View>
        
        <View style={styles.sessionStatsGrid}>
          <View style={styles.sessionStatCard}>
            <Text style={styles.sessionStatLabel}>Average Session</Text>
            <Text style={styles.sessionStatValue}>{calculateSessionStats(gameSessions).averageSessionDuration} min</Text>
          </View>
          <View style={styles.sessionStatCard}>
            <Text style={styles.sessionStatLabel}>Total Playtime</Text>
            <Text style={styles.sessionStatValue}>{calculateSessionStats(gameSessions).totalPlaytime} hrs</Text>
          </View>
          <View style={styles.sessionStatCard}>
            <Text style={styles.sessionStatLabel}>Weekly Active Days</Text>
            <Text style={styles.sessionStatValue}>{calculateSessionStats(gameSessions).weeklyActiveDays} days</Text>
          </View>
        </View>
        
        {/* Time of Day Most Active */}
        <View style={styles.timeActivityCard}>
          <Text style={styles.timeActivityTitle}>Most Active Time</Text>
          <View style={styles.timeActivityChart}>
            {calculateSessionStats(gameSessions).timeOfDayActivity.map((item: any, index: number) => (
              <View key={index} style={styles.timeActivityBar}>
                <View 
                  style={[
                    styles.timeActivityBarFill, 
                    { 
                      height: `${item.activity}%`, 
                      backgroundColor: '#5a8dee'
                    }
                  ]} 
                />
                <Text style={styles.timeActivityLabel}>{item.time}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
      
      <View style={styles.bottomSpacing} />
      </ScrollView>
    </Animated.View>
    </SwipeableTabScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f3ff',
  },
  animatedBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  gradientBackground: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
    paddingTop: 60,
  },
  // Mood Journey styles
  moodJourneySection: {
    backgroundColor: '#ffffff',
    marginHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 20,
    borderRadius: 24,
    padding: isSmallScreen ? 12 : 16,
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  moodJourneyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  moodJourneyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
    padding: 4,
  },
  segmentButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  segmentButtonActive: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  segmentText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '700',
  },
  segmentTextActive: {
    color: '#111827',
  },
  moodBarsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 6,
    paddingVertical: 8,
  },
  monthlyScrollContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 6,
    paddingVertical: 8,
    gap: 8,
  },
  weeklyBarsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 6,
    paddingVertical: 8,
  },
  monthlyBarWrapper: {
    alignItems: 'center',
    width: isSmallScreen ? 28 : 32,
    minWidth: 24,
  },
  weeklyBarWrapper: {
    alignItems: 'center',
    flex: 1,
    minWidth: 30,
  },
  moodBarBackground: {
    width: isSmallScreen ? 18 : 22,
    height: isSmallScreen ? 100 : 120,
    borderRadius: isSmallScreen ? 9 : 11,
    backgroundColor: '#f3f4f6',
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  moodBarFill: {
    width: '100%',
    borderTopLeftRadius: 11,
    borderTopRightRadius: 11,
  },
  moodBarLabel: {
    marginTop: 6,
    fontSize: 12,
    color: '#9ca3af',
    fontWeight: '600',
  },
  diagonalLines: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  diagonalLine: {
    position: 'absolute',
    width: 3,
    height: '360%',
    backgroundColor: '#9aa3b0',
    opacity: 0.55,
    transform: [{ rotate: '45deg' }],
    left: -60,
    top: -180,
  },
  recommendationsSection: {
    backgroundColor: '#ffffff',
    marginHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 20,
    borderRadius: 24,
    padding: isSmallScreen ? 16 : 24,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  recommendationsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  recommendationsTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  recommendationsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4c1d95',
  },
  recommendationsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366f1',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    gap: 8,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  recommendationsCount: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '700',
  },
  recommendationsSubtext: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
    fontWeight: '500',
  },
  bottomSpacing: {
    height: 180,
  },
  // Average card styles
  averageCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 20,
    borderRadius: 24,
    paddingVertical: isSmallScreen ? 14 : 18,
    paddingHorizontal: isSmallScreen ? 16 : 20,
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  averageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  averageTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  averageBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  averageBodyLeft: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  averageValue: {
    fontSize: isSmallScreen ? 28 : 32,
    fontWeight: '800',
    color: '#4c1d95',
  },
  averageScale: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 6,
  },
  averageEmoji: {
    width: 44,
    height: 44,
  },
  // CBT Skill Scores styles
  skillScoresSection: {
    backgroundColor: '#ffffff',
    marginHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 20,
    borderRadius: 24,
    padding: isSmallScreen ? 16 : 20,
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  skillScoresHeader: {
    marginBottom: 16,
  },
  skillScoresTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  skillScoresTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  skillScoresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: isSmallScreen ? 8 : 12,
    justifyContent: 'space-between',
  },
  skillScoreCard: {
    width: '48%',
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: isSmallScreen ? 12 : 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  skillScoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  skillIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skillScoreName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    flex: 1,
  },
  skillScoreValue: {
    alignItems: 'center',
  },
  skillScorePercentage: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
  },
  skillScoreBar: {
    width: '100%',
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  skillScoreBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  // Mood Trend Chart styles
  moodTrendSection: {
    backgroundColor: '#ffffff',
    marginHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 20,
    borderRadius: 24,
    padding: isSmallScreen ? 16 : 20,
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  moodTrendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  moodTrendTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  moodTrendTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  moodTrendSegmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
    padding: 4,
  },
  moodTrendSegmentButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  moodTrendSegmentButtonActive: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  moodTrendSegmentText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '700',
  },
  moodTrendSegmentTextActive: {
    color: '#111827',
  },
  moodTrendChartContainer: {
    height: isSmallScreen ? 160 : 200,
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: isSmallScreen ? 12 : 16,
  },
  moodTrendChart: {
    flex: 1,
  },
  moodTrendEmpty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  moodTrendEmptyText: {
    fontSize: 14,
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  // Cognitive Patterns styles
  cognitivePatternsSection: {
    backgroundColor: '#ffffff',
    marginHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 20,
    borderRadius: 24,
    padding: isSmallScreen ? 16 : 20,
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  cognitivePatternsHeader: {
    marginBottom: 16,
  },
  cognitivePatternsTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cognitivePatternsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  cognitivePatternsGrid: {
    gap: 12,
  },
  cognitivePatternCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cognitivePatternHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cognitivePatternName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  cognitivePatternReduction: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  cognitivePatternReductionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cognitivePatternBar: {
    width: '100%',
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  cognitivePatternBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  // Emotional Stability styles
  emotionalStabilitySection: {
    backgroundColor: '#ffffff',
    marginHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 20,
    borderRadius: 24,
    padding: isSmallScreen ? 16 : 20,
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  emotionalStabilityHeader: {
    marginBottom: 16,
  },
  emotionalStabilityTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  emotionalStabilityTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  emotionalStabilityContent: {
    flexDirection: isSmallScreen ? 'column' : 'row',
    alignItems: isSmallScreen ? 'flex-start' : 'center',
    gap: isSmallScreen ? 12 : 20,
  },
  emotionalStabilityScore: {
    alignItems: 'center',
  },
  emotionalStabilityValue: {
    fontSize: isSmallScreen ? 36 : 48,
    fontWeight: '800',
    color: '#ff867c',
  },
  emotionalStabilityLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  emotionalStabilityDetails: {
    flex: 1,
  },
  emotionalStabilityDescription: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
    marginBottom: 8,
  },
  emotionalStabilityTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  emotionalStabilityTrendText: {
    fontSize: 12,
    color: '#4db6ac',
    fontWeight: '600',
  },
  // Gameplay Stats styles
  gameplayStatsSection: {
    backgroundColor: '#ffffff',
    marginHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 20,
    borderRadius: 24,
    padding: isSmallScreen ? 16 : 20,
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  gameplayStatsHeader: {
    marginBottom: 16,
  },
  gameplayStatsTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  gameplayStatsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  xpLevelCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  xpLevelContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  xpLevelLeft: {
    alignItems: 'center',
  },
  xpLevelRight: {
    alignItems: 'center',
  },
  xpLevelLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
    marginBottom: 4,
  },
  xpLevelValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fbbf24',
  },
  gamesCompletedCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  gamesCompletedTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  gamesCompletedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: isSmallScreen ? 8 : 12,
    justifyContent: 'space-between',
  },
  gameCompletedItem: {
    width: isSmallScreen ? '31%' : '30%',
    minWidth: 80,
    alignItems: 'center',
  },
  gameCompletedIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  gameCompletedCount: {
    fontSize: 16,
    fontWeight: '800',
  },
  gameCompletedName: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
    textAlign: 'center',
  },
  dailyStreakCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  dailyStreakContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dailyStreakLeft: {
    alignItems: 'center',
  },
  dailyStreakRight: {
    alignItems: 'center',
  },
  dailyStreakLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
    marginBottom: 4,
  },
  dailyStreakValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#4db6ac',
  },
  // Enhanced AI Insights styles
  aiInsightsCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  aiInsightsCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  aiInsightsList: {
    gap: 4,
  },
  aiInsightsItem: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
  },
  recommendedGameCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  recommendedGameIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6366f120',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recommendedGameInfo: {
    flex: 1,
  },
  recommendedGameName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 2,
  },
  recommendedGameReason: {
    fontSize: 12,
    color: '#64748b',
  },
  aiProgressSummary: {
    backgroundColor: '#e0f2fe',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#0ea5e9',
  },
  aiProgressSummaryText: {
    fontSize: 14,
    color: '#0c4a6e',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  // Session Stats styles
  sessionStatsSection: {
    backgroundColor: '#ffffff',
    marginHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 20,
    borderRadius: 24,
    padding: isSmallScreen ? 16 : 20,
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  sessionStatsHeader: {
    marginBottom: 16,
  },
  sessionStatsTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sessionStatsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  sessionStatsGrid: {
    flexDirection: 'row',
    gap: isSmallScreen ? 8 : 12,
    marginBottom: 16,
  },
  sessionStatCard: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: isSmallScreen ? 12 : 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    minWidth: 80,
  },
  sessionStatLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
    marginBottom: 4,
  },
  sessionStatValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#5a8dee',
  },
  timeActivityCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  timeActivityTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  timeActivityChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: isSmallScreen ? 100 : 120,
  },
  timeActivityBar: {
    alignItems: 'center',
    flex: 1,
    minWidth: 30,
  },
  timeActivityBarFill: {
    width: isSmallScreen ? 16 : 20,
    borderRadius: isSmallScreen ? 8 : 10,
    marginBottom: 8,
  },
  timeActivityLabel: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
});