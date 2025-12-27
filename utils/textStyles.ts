// Simple, reliable text styles for React Native
import { StyleSheet } from 'react-native';
import { colors } from '@/constants/designSystem';

export const textStyles = StyleSheet.create({
  // Headings
  h1: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 38,
    color: colors.text.primary,
  },
  h2: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
    color: colors.text.primary,
  },
  h3: {
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 31,
    color: colors.text.primary,
  },
  h4: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
    color: colors.text.primary,
  },
  
  // Body Text
  body: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 26,
    color: colors.text.primary,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 21,
    color: colors.text.secondary,
  },
  
  // Special Text
  emphasis: {
    fontSize: 16,
    fontWeight: '400',
    fontStyle: 'italic',
    lineHeight: 26,
    color: colors.text.accent,
  },
  
  // UI Text
  button: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 19,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 17,
    color: colors.text.tertiary,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
    color: colors.text.secondary,
  },
  
  // White text variants
  h1White: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 38,
    color: colors.neutral.white,
  },
  h2White: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
    color: colors.neutral.white,
  },
  bodyWhite: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 26,
    color: colors.neutral.white,
  },
  bodySmallWhite: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 21,
    color: colors.neutral.white,
  },
  
  // Button text
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 19,
    color: colors.neutral.white,
  },
  
  // Mood text
  moodText: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 19,
    color: colors.text.secondary,
  },
  moodTextSelected: {
    color: colors.neutral.white,
  },
  
  // Stat text
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 29,
    color: colors.text.primary,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 17,
    color: colors.text.secondary,
  },
  
  // Section titles
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
    color: colors.text.primary,
    marginBottom: 16,
  },
});

