import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure how notifications are handled when the app is foregrounded
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export type DailyReminderOptions = {
  hour?: number;    // 0-23
  minute?: number;  // 0-59
  identifier?: string; // custom id for the scheduled notification
};

const DEFAULT_REMINDER_ID = 'daily-mood-reminder';

export const NotificationService = {
  async requestPermissionsAsync() {
    const settings = await Notifications.getPermissionsAsync();
    if (settings.granted || settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
      return true;
    }
    const req = await Notifications.requestPermissionsAsync();
    return req.granted || req.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
  },

  async scheduleDailyMoodReminder(options: DailyReminderOptions = {}) {
    const granted = await this.requestPermissionsAsync();
    if (!granted) return null;

    const hour = options.hour ?? 20;    // default 8:00 PM local time
    const minute = options.minute ?? 0;
    const identifier = options.identifier ?? DEFAULT_REMINDER_ID;

    // Cancel any existing with same identifier
    await this.cancelScheduledNotification(identifier);

    // Ensure Android notification channel
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Default',
        importance: Notifications.AndroidImportance.DEFAULT,
        sound: undefined,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    const trigger: Notifications.DailyTriggerInput = {
      hour,
      minute,
      repeats: true,
    };

    const id = await Notifications.scheduleNotificationAsync({
      identifier,
      content: {
        title: 'Daily Mood Check',
        body: 'How are you feeling today? Tap to log your mood.',
        sound: Platform.OS === 'ios' ? undefined : undefined,
        priority: Notifications.AndroidNotificationPriority.DEFAULT,
      },
      trigger,
    });

    return id;
  },

  async cancelScheduledNotification(identifier: string = DEFAULT_REMINDER_ID) {
    try {
      await Notifications.cancelScheduledNotificationAsync(identifier);
    } catch {
      // Identifier may not exist; ignore
    }
  },

  async cancelAll() {
    await Notifications.cancelAllScheduledNotificationsAsync();
  },
};


