export const colors = {
  // Primary Palette
  primary: {
    pastelPurple: '#9575CD',
    warmCoral: '#FF867C',
  },

  // Secondary Palette
  secondary: {
    calmBlue: '#5A8DEE',
    softTeal: '#4DB6AC',
  },

  // Neutral Support
  neutral: {
    lightSand: '#FAF3E0',
    charcoalGrey: '#37474F',
    offWhite: '#FDFDFD',
    white: '#FFFFFF',
  },

  // Semantic Colors
  semantic: {
    success: '#4DB6AC', // Teal for success
    warning: '#FFB74D', // Muted orange for warnings
    error: '#FF867C',   // Coral for errors (not harsh red)
    info: '#5A8DEE',    // Calm blue for info
  },

  // Status Colors
  status: {
    active: '#4DB6AC',
    inactive: '#B0BEC5',
    pending: '#FFB74D',
    completed: '#4DB6AC',
  },

  // Background Colors
  background: {
    primary: '#FAF3E0',    // Light sand
    secondary: '#FDFDFD',  // Off-white
    card: '#FFFFFF',
    modal: '#FDFDFD',
    overlay: 'rgba(0, 0, 0, 0.5)',
  },

  // Text Colors
  text: {
    primary: '#37474F',    // Charcoal grey
    secondary: '#546E7A',  // Lighter grey
    tertiary: '#90A4AE',   // Even lighter grey
    inverse: '#FFFFFF',
    accent: '#4DB6AC',     // Teal for emphasis
    link: '#5A8DEE',       // Calm blue for links
  },

  // Border Colors
  border: {
    light: '#E0E0E0',
    medium: '#BDBDBD',
    dark: '#9E9E9E',
    accent: '#4DB6AC',
  },

  // Shadow Colors
  shadow: {
    light: 'rgba(0, 0, 0, 0.1)',
    medium: 'rgba(0, 0, 0, 0.15)',
    dark: 'rgba(0, 0, 0, 0.2)',
  },
} as const;

// ============================================================================
// GRADIENTS
// ============================================================================

export const gradients = {
  // Primary Gradients
  primary: ['#5A8DEE', '#4DB6AC'],           // Calm blue to soft teal
  secondary: ['#9575CD', '#5A8DEE'],         // Pastel purple to calm blue
  warm: ['#FF867C', '#FFB74D'],              // Warm coral to muted orange

  // Game Gradients
  thoughtSorter: ['#5A8DEE', '#3B82F6'],     // Blue gradient
  realityDetective: ['#4DB6AC', '#26A69A'],  // Teal gradient
  mazeNavigator: ['#9575CD', '#7E57C2'],     // Purple gradient
  reframeMaster: ['#FF867C', '#FF7043'],     // Coral gradient
  emotionBubbles: ['#FF867C', '#E57373'],    // Red-coral gradient
  mindfulGarden: ['#4DB6AC', '#26A69A'],     // Teal gradient

  // Background Gradients
  background: ['#F9F8F6', '#FFFFFF'],        // Pastel purple to slightly dark lavender
  card: ['#FFFFFF', '#F8F9FA'],              // White to very light grey

  // Button Gradients
  buttonPrimary: ['#4DB6AC', '#26A69A'],     // Teal gradient
  buttonSecondary: ['#5A8DEE', '#3B82F6'],   // Blue gradient
  buttonAccent: ['#FF867C', '#FF7043'],      // Coral gradient
} as const;

export const animationGradients = {
  animatedGradientBackground: {
    height: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: 'linear-gradient(to top, #341539,rgb(116, 42, 128),rgb(162, 69, 176), #9575CD)',
    backgroundSize: '400% 400%',
    animation: 'gradientAnimation 15s ease infinite alternate',
  },

} as const;

// ============================================================================
// TYPOGRAPHY
// ============================================================================

export const typography = {
  // Font Families
  fonts: {
    primary: 'Nunito_400Regular',       // For headings - use system font
    secondary: 'SourceSans3_400Regular',     // For body text - use system font
    mono: 'Courier New',     // For code or special text
  },

  // Font Sizes
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 32,
    '5xl': 36,
    '6xl': 48,
  },

  // Font Weights
  weights: {
    light: '300',
    regular: '400',
    medium: '500',
    semiBold: '600',
    bold: '700',
    extraBold: '800',
  },

  // Line Heights
  lineHeights: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.6,
    loose: 1.8,
  },

  // Text Styles
  styles: {
    // Headings
    h1: {
      fontSize: 32,
      fontFamily: 'Nunito_700Bold',
      lineHeight: 38,
      color: colors.text.primary,
    },
    h2: {
      fontSize: 28,
      fontFamily: 'Nunito_700Bold',
      lineHeight: 36,
      color: colors.text.primary,
    },
    h3: {
      fontSize: 24,
      fontFamily: 'Nunito_600SemiBold',
      lineHeight: 31,
      color: colors.text.primary,
    },
    h4: {
      fontSize: 20,
      fontFamily: 'Nunito_600SemiBold',
      lineHeight: 28,
      color: colors.text.primary,
    },

    // Body Text
    body: {
      fontSize: 16,
      fontFamily: 'SourceSans3_400Regular',
      lineHeight: 26,
      color: colors.text.primary,
    },
    bodySmall: {
      fontSize: 14,
      fontFamily: 'SourceSans3_400Regular',
      lineHeight: 21,
      color: colors.text.secondary,
    },

    // Special Text
    emphasis: {
      fontSize: 16,
      fontFamily: 'SourceSans3_400Regular',
      fontStyle: 'italic',
      lineHeight: 26,
      color: colors.text.accent,
    },
    quote: {
      fontSize: 18,
      fontFamily: 'SourceSans3_400Regular',
      fontStyle: 'italic',
      lineHeight: 29,
      color: colors.secondary.softTeal,
    },

    // UI Text
    button: {
      fontSize: 16,
      fontFamily: 'SourceSans3_600SemiBold',
      lineHeight: 19,
    },
    caption: {
      fontSize: 12,
      fontFamily: 'SourceSans3_400Regular',
      lineHeight: 17,
      color: colors.text.tertiary,
    },
    label: {
      fontSize: 14,
      fontFamily: 'SourceSans3_600SemiBold',
      lineHeight: 20,
      color: colors.text.secondary,
    },
  },
} as const;

// ============================================================================
// SPACING
// ============================================================================

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
  '4xl': 96,
} as const;

// ============================================================================
// BORDER RADIUS
// ============================================================================

export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  '3xl': 24,
  full: 9999,
} as const;

// ============================================================================
// SHADOWS
// ============================================================================

export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: colors.shadow.light,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: colors.shadow.medium,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: colors.shadow.dark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 8,
  },
  xl: {
    shadowColor: colors.shadow.dark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 16,
  },
} as const;

// ============================================================================
// COMPONENT STYLES
// ============================================================================

export const components = {
  // Button Styles
  button: {
    primary: {
      backgroundColor: colors.primary.pastelPurple,
      borderRadius: borderRadius.lg,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      ...shadows.sm,
    },
    secondary: {
      backgroundColor: colors.primary.warmCoral,
      borderRadius: borderRadius.lg,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      ...shadows.sm,
    },
    accent: {
      backgroundColor: colors.secondary.calmBlue,
      borderRadius: borderRadius.lg,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      ...shadows.sm,
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: 2,
      borderColor: colors.primary.pastelPurple,
      borderRadius: borderRadius.lg,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
    },
    ghost: {
      backgroundColor: 'transparent',
      borderRadius: borderRadius.lg,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
    },
  },

  // Card Styles
  card: {
    primary: {
      backgroundColor: colors.background.card,
      borderRadius: borderRadius.xl,
      padding: spacing.lg,
      ...shadows.md,
    },
    secondary: {
      backgroundColor: colors.background.secondary,
      borderRadius: borderRadius.lg,
      padding: spacing.md,
      ...shadows.sm,
    },
  },

  // Input Styles
  input: {
    primary: {
      backgroundColor: colors.background.card,
      borderWidth: 1,
      borderColor: colors.border.light,
      borderRadius: borderRadius.lg,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      fontSize: typography.sizes.base,
      fontFamily: typography.fonts.secondary,
      color: colors.text.primary,
    },
    focused: {
      borderColor: colors.primary.pastelPurple,
      ...shadows.sm,
    },
    error: {
      borderColor: colors.semantic.error,
    },
  },

  // Tab Styles
  tab: {
    active: {
      backgroundColor: colors.primary.pastelPurple,
      borderRadius: borderRadius.lg,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
    },
    inactive: {
      backgroundColor: 'transparent',
      borderRadius: borderRadius.lg,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
    },
  },
} as const;

// ============================================================================
// ANIMATION DURATIONS
// ============================================================================

export const animations = {
  fast: 150,
  normal: 300,
  slow: 500,
  slower: 750,
} as const;

// ============================================================================
// BREAKPOINTS (for responsive design)
// ============================================================================

export const breakpoints = {
  sm: 375,
  md: 768,
  lg: 1024,
  xl: 1280,
} as const;

// ============================================================================
// GAME-SPECIFIC COLORS
// ============================================================================

export const gameColors = {
  thoughtSorter: {
    primary: colors.primary.warmCoral,
    secondary: colors.primary.pastelPurple,
    gradient: gradients.thoughtSorter,
  },
  realityDetective: {
    primary: colors.primary.pastelPurple,
    secondary: colors.secondary.softTeal,
    gradient: gradients.realityDetective,
  },
  mazeNavigator: {
    primary: colors.secondary.softTeal,
    secondary: colors.primary.warmCoral,
    gradient: gradients.mazeNavigator,
  },
  reframeMaster: {
    primary: colors.secondary.calmBlue,
    secondary: colors.semantic.warning,
    gradient: gradients.reframeMaster,
  },
  emotionBubbles: {
    primary: colors.secondary.calmBlue,
    secondary: colors.semantic.error,
    gradient: gradients.emotionBubbles,
  },
  mindfulGarden: {
    primary: colors.primary.pastelPurple,
    secondary: colors.primary.warmCoral,
    gradient: gradients.mindfulGarden,
  },
} as const;

// ============================================================================
// MOOD COLORS
// ============================================================================

export const moodColors = {
  1: '#FF6B6B',  // Very low - red
  2: '#FF8E53',  // Low - orange-red
  3: '#FFD93D',  // Moderate - yellow
  4: '#6BCF7F',  // Good - light green
  5: '#4ECDC4',  // Very good - teal
  6: '#45B7D1',  // Great - blue
  7: '#96CEB4',  // Excellent - mint
  8: '#FFEAA7',  // Amazing - light yellow
  9: '#DDA0DD',  // Fantastic - plum
  10: '#98D8C8', // Perfect - seafoam
} as const;

// ============================================================================
// DIFFICULTY COLORS
// ============================================================================

export const difficultyColors = {
  beginner: {
    background: '#E8F5E8',
    border: '#4CAF50',
    text: '#2E7D32',
  },
  intermediate: {
    background: '#FFF3E0',
    border: '#FF9800',
    text: '#E65100',
  },
  advanced: {
    background: '#FFEBEE',
    border: '#F44336',
    text: '#C62828',
  },
  'all-levels': {
    background: '#E3F2FD',
    border: '#2196F3',
    text: '#1565C0',
  },
} as const;

// ============================================================================
// EXPORT ALL
// ============================================================================

export default {
  colors,
  gradients,
  typography,
  spacing,
  borderRadius,
  shadows,
  components,
  animations,
  breakpoints,
  gameColors,
  moodColors,
  difficultyColors,
};
