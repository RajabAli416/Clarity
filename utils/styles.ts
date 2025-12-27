/**
 * Common Style Utilities
 * Reusable style functions and common component styles
 */

import { StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { colors, typography, spacing, borderRadius, shadows, components } from '@/constants/designSystem';

// ============================================================================
// COMMON STYLE FUNCTIONS
// ============================================================================

/**
 * Create a gradient background style
 */
export const createGradientStyle = (colors: string[]): ViewStyle => ({
  backgroundColor: colors[0], // Fallback color
});

/**
 * Create a card style with consistent padding and shadows
 */
export const createCardStyle = (variant: 'primary' | 'secondary' = 'primary'): ViewStyle => ({
  ...components.card[variant],
});

/**
 * Create a button style with consistent padding and colors
 */
export const createButtonStyle = (variant: 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' = 'primary'): ViewStyle => ({
  ...components.button[variant],
});

/**
 * Create a text style with consistent typography
 */
export const createTextStyle = (variant: keyof typeof typography.styles = 'body'): TextStyle => ({
  ...typography.styles[variant],
});

/**
 * Create an input style with consistent styling
 */
export const createInputStyle = (state: 'default' | 'focused' | 'error' = 'default'): ViewStyle => ({
  ...components.input.primary,
  ...(state === 'focused' && components.input.focused),
  ...(state === 'error' && components.input.error),
});

// ============================================================================
// COMMON STYLES
// ============================================================================

export const commonStyles = StyleSheet.create({
  // Layout
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  
  safeArea: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  column: {
    flexDirection: 'column',
  },
  
  spaceBetween: {
    justifyContent: 'space-between',
  },
  
  spaceAround: {
    justifyContent: 'space-around',
  },
  
  // Padding
  paddingXs: {
    padding: spacing.xs,
  },
  
  paddingSm: {
    padding: spacing.sm,
  },
  
  paddingMd: {
    padding: spacing.md,
  },
  
  paddingLg: {
    padding: spacing.lg,
  },
  
  paddingXl: {
    padding: spacing.xl,
  },
  
  // Margin
  marginXs: {
    margin: spacing.xs,
  },
  
  marginSm: {
    margin: spacing.sm,
  },
  
  marginMd: {
    margin: spacing.md,
  },
  
  marginLg: {
    margin: spacing.lg,
  },
  
  marginXl: {
    margin: spacing.xl,
  },
  
  // Text
  textCenter: {
    textAlign: 'center',
  },
  
  textLeft: {
    textAlign: 'left',
  },
  
  textRight: {
    textAlign: 'right',
  },
  
  // Basic text styles to ensure text renders
  basicText: {
    fontSize: 16,
    color: colors.text.primary,
  },
  
  basicHeading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  
  // Borders
  borderRounded: {
    borderRadius: borderRadius.lg,
  },
  
  borderRoundedXl: {
    borderRadius: borderRadius.xl,
  },
  
  borderRoundedFull: {
    borderRadius: 30,
  },
  
  // Shadows
  shadowSm: {
    ...shadows.sm,
  },
  
  shadowMd: {
    ...shadows.md,
  },
  
  shadowLg: {
    ...shadows.lg,
  },
  
  // Backgrounds
  backgroundPrimary: {
    backgroundColor: colors.background.primary,
  },
  
  backgroundSecondary: {
    backgroundColor: colors.background.secondary,
  },
  
  backgroundCard: {
    backgroundColor: colors.background.card,
  },
  
  // Loading states
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
  },
  
  loadingText: {
    ...typography.styles.body,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  
  // Error states
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    padding: spacing.lg,
  },
  
  errorText: {
    ...typography.styles.body,
    color: colors.semantic.error,
    textAlign: 'center',
  },
  
  // Success states
  successContainer: {
    backgroundColor: colors.semantic.success,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    margin: spacing.md,
  },
  
  successText: {
    ...typography.styles.body,
    color: colors.neutral.white,
    textAlign: 'center',
  },
  
  // Game specific
  gameCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    marginBottom: spacing.md,
    ...shadows.md,
    overflow: 'hidden',
  },
  
  gameCardGradient: {
    padding: spacing.lg,
  },
  
  gameCardContent: {
    padding: spacing.lg,
    paddingTop: spacing.md,
  },
  
  // Mood selector
  moodButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral.lightSand,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  
  moodButtonSelected: {
    backgroundColor: colors.primary.pastelPurple,
  },
  
  moodText: {
    ...typography.styles.button,
    color: colors.text.secondary,
  },
  
  moodTextSelected: {
    color: colors.neutral.white,
  },
  
  // Difficulty badges
  difficultyBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  
  difficultyText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semiBold,
  },
  
  // Progress bars
  progressBar: {
    height: 8,
    backgroundColor: colors.neutral.lightSand,
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
  },
  
  progressFill: {
    height: '100%',
    borderRadius: borderRadius.sm,
  },
  
  // Tab styles
  tabContainer: {
    backgroundColor: colors.background.secondary,
    borderTopColor: colors.border.light,
    paddingBottom: spacing.sm,
    paddingTop: spacing.sm,
    height: 80,
  },
  
  tabActive: {
    color: colors.primary.pastelPurple,
  },
  
  tabInactive: {
    color: colors.text.tertiary,
  },
  
  // Header styles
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
  
  // Section styles
  section: {
    padding: spacing.lg,
  },
  
  sectionTitle: {
    ...typography.styles.h3,
    marginBottom: spacing.md,
  },
  
  sectionSubtitle: {
    ...typography.styles.bodySmall,
    marginBottom: spacing.lg,
  },
  
  // Button styles
  button: {
    ...createButtonStyle('primary'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  buttonText: {
    ...typography.styles.button,
    color: colors.neutral.white,
  },
  
  buttonSecondary: {
    ...createButtonStyle('secondary'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  buttonAccent: {
    ...createButtonStyle('accent'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  buttonOutline: {
    ...createButtonStyle('outline'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  buttonGhost: {
    ...createButtonStyle('ghost'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // Input styles
  input: {
    ...createInputStyle('default'),
  },
  
  inputFocused: {
    ...createInputStyle('focused'),
  },
  
  inputError: {
    ...createInputStyle('error'),
  },
  
  inputLabel: {
    ...typography.styles.label,
    marginBottom: spacing.sm,
  },
  
  // Card styles
  card: {
    ...createCardStyle('primary'),
  },
  
  cardSecondary: {
    ...createCardStyle('secondary'),
  },
  
  // List styles
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  
  listItemLast: {
    borderBottomWidth: 0,
  },
  
  // Stats styles
  statCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: spacing.xs,
    ...shadows.sm,
  },
  
  statNumber: {
    ...typography.styles.h2,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  
  statLabel: {
    ...typography.styles.caption,
  },
  
  // Achievement styles
  achievementCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  
  achievementIcon: {
    fontSize: 32,
    marginRight: spacing.md,
  },
  
  achievementContent: {
    flex: 1,
  },
  
  achievementTitle: {
    ...typography.styles.h4,
    marginBottom: spacing.xs,
  },
  
  achievementDescription: {
    ...typography.styles.bodySmall,
  },
});

// ============================================================================
// RESPONSIVE STYLES
// ============================================================================

export const responsiveStyles = {
  // Small screens (phones)
  small: {
    padding: spacing.md,
    fontSize: typography.sizes.sm,
  },
  
  // Medium screens (tablets)
  medium: {
    padding: spacing.lg,
    fontSize: typography.sizes.base,
  },
  
  // Large screens (desktop)
  large: {
    padding: spacing.xl,
    fontSize: typography.sizes.lg,
  },
};

// ============================================================================
// ANIMATION STYLES
// ============================================================================

export const animationStyles = {
  fadeIn: {
    opacity: 1,
  },
  
  fadeOut: {
    opacity: 0,
  },
  
  slideInUp: {
    transform: [{ translateY: 0 }],
  },
  
  slideOutDown: {
    transform: [{ translateY: 100 }],
  },
  
  scaleIn: {
    transform: [{ scale: 1 }],
  },
  
  scaleOut: {
    transform: [{ scale: 0.9 }],
  },
};

export default commonStyles;

