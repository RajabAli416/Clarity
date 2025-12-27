import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface GameCardProps {
  game: {
    id: number;
    title: string;
    description: string;
    cbtTechnique: string;
    difficulty: string;
    duration: string;
    color: string;
    gradient: string[];
  };
  onPress: () => void;
}

export default function GameCard({ game, onPress }: GameCardProps) {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner':
        return { backgroundColor: '#dcfce7', borderColor: '#16a34a' };
      case 'Intermediate':
        return { backgroundColor: '#fef3c7', borderColor: '#d97706' };
      case 'Advanced':
        return { backgroundColor: '#fee2e2', borderColor: '#dc2626' };
      default:
        return { backgroundColor: '#e0e7ff', borderColor: '#3b82f6' };
    }
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <LinearGradient
        colors={game.gradient}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.title}>{game.title}</Text>
        <Text style={styles.duration}>{game.duration}</Text>
      </LinearGradient>
      
      <View style={styles.content}>
        <Text style={styles.description}>{game.description}</Text>
        <View style={styles.footer}>
          <View style={styles.techniqueTag}>
            <Text style={styles.techniqueText}>{game.cbtTechnique}</Text>
          </View>
          <View style={[styles.difficultyBadge, getDifficultyColor(game.difficulty)]}>
            <Text style={styles.difficultyText}>{game.difficulty}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
  },
  header: {
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  duration: {
    fontSize: 14,
    color: '#bfdbfe',
  },
  content: {
    padding: 20,
    paddingTop: 16,
  },
  description: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
    marginBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  techniqueTag: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  techniqueText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  difficultyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: '600',
  },
});