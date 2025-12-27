import { StyleSheet, Dimensions } from 'react-native';
import { colors, spacing, borderRadius, typography, shadows } from '@/constants/designSystem';
import { commonStyles } from '@/utils/styles';

export const onboardingTheme = StyleSheet.create({
  // Layout
  screen: {
    ...commonStyles.container,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing['2xl'],
    justifyContent: 'space-between',
  },

  // Titles
  title: {
    ...typography.styles.h2,
    textAlign: 'center',
    color: colors.text.primary,
    marginBottom: spacing.xl,
  },
  subtitle: {
    ...typography.styles.bodySmall,
    textAlign: 'center',
    color: colors.text.secondary,
    marginBottom: spacing.lg,
  },

  // Option Buttons (like therapy goals)
  optionButton: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border.light,
    marginBottom: spacing.md,
  },
  optionButtonSelected: {
    borderColor: colors.primary.pastelPurple,
    backgroundColor: 'rgba(77, 182, 172, 0.1)',
  },
  optionText: {
    ...typography.styles.body,
    color: colors.text.primary,
  },
  optionTextSelected: {
    color: colors.primary.pastelPurple,
    fontWeight: typography.weights.semiBold,
  },

  // Continue Button
  continueButton: {
    backgroundColor: colors.primary.pastelPurple,
    borderRadius: borderRadius.full,
    paddingVertical: spacing.md,
    alignItems: 'center',
    flex: 1,
    ...shadows.md,
  },
  continueText: {
    ...typography.styles.button,
    color: colors.neutral.white,
  },

  // Progress Bar
  progressContainer: {
    height: 6,
    backgroundColor: colors.border.light,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
    marginVertical: spacing.lg,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary.warmCoral,
  },

  // Assessment Header
  assessmentHeader: {
    marginBottom: spacing.xl,
  },
  assessmentLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },

  // Gender Selection
  genderSelectionContainer: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  genderSelectionContent: {
    paddingTop: 60,
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
  genderOptions: {
    flexDirection: 'column',
    gap: spacing.lg,
    marginBottom: spacing.xl,
  },
  genderOption: {
    height: 140,
    borderRadius: borderRadius.xl,
    backgroundColor: colors.background.card,
    borderWidth: 1,
    borderColor: colors.border.light,
    overflow: 'hidden',
  },
  genderOptionSelected: {
    borderColor: colors.secondary.softTeal,
    backgroundColor: colors.background.card,
    borderWidth: 2,
  },
  genderCardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  genderLeftContent: {
    flex: 1,
  },
  genderCardText: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 25,
  },
  genderCardTextSelected: {
    color: colors.secondary.softTeal,
  },
  genderSymbol: {
    fontSize: 24,
    color: colors.secondary.softTeal,
    fontWeight: 'bold',
  },
  genderCardImage: {
    width: 80,
    height: 80,
  },
  preferNotToSay: {
    alignSelf: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.full,
    backgroundColor: '#E8F5E8',
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  preferNotToSaySelected: {
    backgroundColor: '#E8F5E8',
    borderColor: colors.secondary.softTeal,
    borderWidth: 2,
  },
  preferNotToSayText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text.primary,
    textAlign: 'center',
  },
  preferNotToSayTextSelected: {
    color: colors.secondary.softTeal,
    fontWeight: '600',
  },

  // Step Container
  stepContainer: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  stepContainerContent: {
    paddingTop: 60,
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },

  // Goal Options Container
  goalOptions: {
    paddingVertical: spacing.md,
    minHeight: 100,
  },

  // Wheel Picker Containers
  ageWheelContainer: {
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    backgroundColor: colors.neutral.lightSand,
  },
  weightWheelContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    backgroundColor: colors.neutral.lightSand,
  },
  weightWheelWithLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    backgroundColor: colors.neutral.lightSand,
  },
  weightUnitLabel: {
    fontSize: 32,
    color: colors.text.primary,
    fontWeight: '600',
    marginLeft: spacing.md,
    position: 'absolute',
    right: -30,
    top: '50%',
    transform: [{ translateY: -12 }],
    backgroundColor: colors.neutral.lightSand,
  },

  // Navigation
  navigationButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  backButtonInline: {
    padding: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background.card,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.sm,
  },
  continueButtonFull: {
    flex: 1,
  },
});
