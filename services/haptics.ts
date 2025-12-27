import * as Haptics from 'expo-haptics';

// Haptics wrapper using expo-haptics with consistent, subtle feedback defaults
export const HapticsService = {
  tap() {
    Haptics.selectionAsync();
  },
  impactLight() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },
  impactMedium() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  },
  impactHeavy() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  },
  success() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  },
  error() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  },
  notification() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  },
};


