import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

export async function setupNotificationChannel(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Timers',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 120, 250],
    });
  }
}

let permissionRequested = false;

export async function ensureNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (permissionRequested) return false;
  permissionRequested = true;
  const result = await Notifications.requestPermissionsAsync();
  return result.granted;
}

export async function scheduleTimerReadyNotification(title: string, seconds: number): Promise<string | null> {
  const allowed = await ensureNotificationPermission();
  if (!allowed || seconds <= 0) return null;
  return Notifications.scheduleNotificationAsync({
    content: { title: 'Ready! 🎉', body: title, sound: true },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds, channelId: 'default' },
  });
}

export async function cancelScheduledNotification(id: string | null): Promise<void> {
  if (!id) return;
  await Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined);
}
