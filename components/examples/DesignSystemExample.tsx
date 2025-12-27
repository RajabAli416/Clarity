/**
 * Design System Usage Example
 * This component demonstrates how to use the new design system
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, spacing, borderRadius, shadows, gradients } from '@/constants/designSystem';
import { commonStyles } from '@/utils/styles';

export default function DesignSystemExample() {
  return (
    <ScrollView style={commonStyles.container}>
      {/* Header with gradient */}
      <LinearGradient
        colors={gradients.primary}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Design System Example</Text>
        <Text style={styles.headerSubtitle}>
          Showcasing the new color palette and typography
        </Text>
      </LinearGradient>

      {/* Color Palette Section */}
      <View style={commonStyles.section}>
        <Text style={commonStyles.sectionTitle}>Color Palette</Text>
        
        {/* Primary Colors */}
        <View style={styles.colorSection}>
          <Text style={styles.colorSectionTitle}>Primary Colors</Text>
          <View style={styles.colorRow}>
            <View style={[styles.colorSwatch, { backgroundColor: colors.primary.warmCoral }]}>
              <Text style={styles.colorLabel}>Calm Blue</Text>
            </View>
            <View style={[styles.colorSwatch, { backgroundColor: colors.primary.pastelPurple }]}>
              <Text style={styles.colorLabel}>Soft Teal</Text>
            </View>
          </View>
        </View>

        {/* Secondary Colors */}
        <View style={styles.colorSection}>
          <Text style={styles.colorSectionTitle}>Secondary Colors</Text>
          <View style={styles.colorRow}>
            <View style={[styles.colorSwatch, { backgroundColor: colors.secondary.softTeal }]}>
              <Text style={styles.colorLabel}>Pastel Purple</Text>
            </View>
            <View style={[styles.colorSwatch, { backgroundColor: colors.secondary.calmBlue }]}>
              <Text style={styles.colorLabel}>Warm Coral</Text>
            </View>
          </View>
        </View>

        {/* Neutral Colors */}
        <View style={styles.colorSection}>
          <Text style={styles.colorSectionTitle}>Neutral Colors</Text>
          <View style={styles.colorRow}>
            <View style={[styles.colorSwatch, { backgroundColor: colors.neutral.lightSand }]}>
              <Text style={styles.colorLabel}>Light Sand</Text>
            </View>
            <View style={[styles.colorSwatch, { backgroundColor: colors.neutral.charcoalGrey }]}>
              <Text style={[styles.colorLabel, { color: colors.neutral.white }]}>Charcoal Grey</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Typography Section */}
      <View style={commonStyles.section}>
        <Text style={commonStyles.sectionTitle}>Typography</Text>
        
        <Text style={typography.styles.h1}>Heading 1 - Poppins SemiBold</Text>
        <Text style={typography.styles.h2}>Heading 2 - Poppins SemiBold</Text>
        <Text style={typography.styles.h3}>Heading 3 - Poppins SemiBold</Text>
        <Text style={typography.styles.h4}>Heading 4 - Poppins Medium</Text>
        
        <Text style={typography.styles.body}>
          Body text - Inter Regular. This is how regular body text looks with proper line height and spacing.
        </Text>
        
        <Text style={typography.styles.bodySmall}>
          Small body text - Inter Regular. Used for secondary information and captions.
        </Text>
        
        <Text style={typography.styles.emphasis}>
          Emphasis text - Inter Italic. Used for quotes and reflections with accent color.
        </Text>
        
        <Text style={typography.styles.quote}>
          "This is a quote style - Inter Italic with pastel purple color for introspection."
        </Text>
      </View>

      {/* Button Examples */}
      <View style={commonStyles.section}>
        <Text style={commonStyles.sectionTitle}>Buttons</Text>
        
        <TouchableOpacity style={[commonStyles.button, { marginBottom: spacing.md }]}>
          <Text style={commonStyles.buttonText}>Primary Button</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[commonStyles.buttonSecondary, { marginBottom: spacing.md }]}>
          <Text style={commonStyles.buttonText}>Secondary Button</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[commonStyles.buttonAccent, { marginBottom: spacing.md }]}>
          <Text style={commonStyles.buttonText}>Accent Button</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[commonStyles.buttonOutline, { marginBottom: spacing.md }]}>
          <Text style={[commonStyles.buttonText, { color: colors.primary.pastelPurple }]}>Outline Button</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[commonStyles.buttonGhost, { marginBottom: spacing.md }]}>
          <Text style={[commonStyles.buttonText, { color: colors.text.primary }]}>Ghost Button</Text>
        </TouchableOpacity>
      </View>

      {/* Card Examples */}
      <View style={commonStyles.section}>
        <Text style={commonStyles.sectionTitle}>Cards</Text>
        
        <View style={commonStyles.card}>
          <Text style={typography.styles.h4}>Primary Card</Text>
          <Text style={typography.styles.body}>
            This is a primary card with standard padding, rounded corners, and shadow.
          </Text>
        </View>
        
        <View style={commonStyles.cardSecondary}>
          <Text style={typography.styles.h4}>Secondary Card</Text>
          <Text style={typography.styles.body}>
            This is a secondary card with lighter styling.
          </Text>
        </View>
      </View>

      {/* Game Color Examples */}
      <View style={commonStyles.section}>
        <Text style={commonStyles.sectionTitle}>Game Colors</Text>
        
        {Object.entries(colors.gameColors || {}).map(([gameName, gameColor]) => (
          <View key={gameName} style={styles.gameColorCard}>
            <LinearGradient
              colors={gameColor.gradient}
              style={styles.gameColorGradient}
            >
              <Text style={styles.gameColorTitle}>
                {gameName.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
              </Text>
            </LinearGradient>
          </View>
        ))}
      </View>

      {/* Mood Colors */}
      <View style={commonStyles.section}>
        <Text style={commonStyles.sectionTitle}>Mood Colors</Text>
        <View style={styles.moodColorsContainer}>
          {Object.entries(colors.moodColors || {}).map(([mood, color]) => (
            <View key={mood} style={[styles.moodColor, { backgroundColor: color }]}>
              <Text style={styles.moodNumber}>{mood}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Stats Example */}
      <View style={commonStyles.section}>
        <Text style={commonStyles.sectionTitle}>Stats Cards</Text>
        <View style={commonStyles.row}>
          <View style={commonStyles.statCard}>
            <Text style={commonStyles.statNumber}>7</Text>
            <Text style={commonStyles.statLabel}>Day Streak</Text>
          </View>
          <View style={commonStyles.statCard}>
            <Text style={commonStyles.statNumber}>8.5</Text>
            <Text style={commonStyles.statLabel}>Avg Mood</Text>
          </View>
          <View style={commonStyles.statCard}>
            <Text style={commonStyles.statNumber}>12</Text>
            <Text style={commonStyles.statLabel}>Games Played</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 60,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: borderRadius['3xl'],
    borderBottomRightRadius: borderRadius['3xl'],
  },
  
  headerTitle: {
    ...typography.styles.h1,
    color: colors.neutral.white,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  
  headerSubtitle: {
    ...typography.styles.body,
    color: colors.neutral.white,
    textAlign: 'center',
    opacity: 0.9,
  },
  
  colorSection: {
    marginBottom: spacing.lg,
  },
  
  colorSectionTitle: {
    ...typography.styles.h4,
    marginBottom: spacing.sm,
  },
  
  colorRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  
  colorSwatch: {
    flex: 1,
    height: 60,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  
  colorLabel: {
    ...typography.styles.caption,
    color: colors.text.primary,
    fontWeight: typography.weights.semiBold,
  },
  
  gameColorCard: {
    marginBottom: spacing.sm,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    ...shadows.sm,
  },
  
  gameColorGradient: {
    padding: spacing.md,
    alignItems: 'center',
  },
  
  gameColorTitle: {
    ...typography.styles.h4,
    color: colors.neutral.white,
    fontWeight: typography.weights.semiBold,
  },
  
  moodColorsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  
  moodColor: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  
  moodNumber: {
    ...typography.styles.caption,
    color: colors.neutral.white,
    fontWeight: typography.weights.bold,
  },
});

