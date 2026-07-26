import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Push reminders for upcoming jobs / invoice paid / estimate accepted.
 * Call from a production build with Expo push credentials configured.
 */
export async function ensureNotificationPermissions(): Promise<boolean> {
  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

export async function scheduleJobReminder(opts: {
  jobId: string;
  title: string;
  when: Date;
}) {
  const ok = await ensureNotificationPermissions();
  if (!ok) return null;
  if (Platform.OS === 'web') return null;

  const triggerDate = new Date(opts.when.getTime() - 60 * 60 * 1000); // 1h before
  if (triggerDate.getTime() <= Date.now()) return null;

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Job reminder',
      body: opts.title,
      data: { jobId: opts.jobId },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
    },
  });
}
