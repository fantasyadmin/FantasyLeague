import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';

export const ALERTS = {
  last_minute: { title: 'דקה אחרונה!', say: 'דקה אחרונה', body: 'הכריזו לשחקנים: נשארה דקה אחרונה', lead: 60000 },
  last_attack: { title: 'התקפה אחרונה!', say: 'התקפה אחרונה', body: 'הכריזו לשחקנים: התקפה אחרונה', lead: 10000 },
};

const id = (gameId, kind) => `game-${gameId}-${kind}`;

/** Cancels this game's reminders (the game paused, ended or changed length). */
export async function cancelGameAlerts(gameId) {
  if (Platform.OS === 'web') return;
  await Promise.all(Object.keys(ALERTS).map((k) => Notifications.cancelScheduledNotificationAsync(id(gameId, k)).catch(() => {})));
}

/**
 * Schedules both alerts on the device itself, so they ring even with the screen locked or the app in the background.
 * `remainingMs` is the time left in the game right now; alerts already in the past (or already announced) are skipped.
 */
export async function scheduleGameAlerts(gameId, remainingMs, done = []) {
  if (Platform.OS === 'web') return;
  try {
    await cancelGameAlerts(gameId);
    const perm = await Notifications.getPermissionsAsync();
    if (perm.status !== 'granted') {
      const req = await Notifications.requestPermissionsAsync();
      if (req.status !== 'granted') return;
    }
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('live-game', { name: 'משחק חי', importance: Notifications.AndroidImportance.MAX, vibrationPattern: [0, 400, 200, 400] });
    }
    for (const [kind, a] of Object.entries(ALERTS)) {
      if (done.includes(kind)) continue;
      const wait = remainingMs - a.lead;
      if (wait <= 1500) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: id(gameId, kind),
        content: { title: a.title, body: a.body, sound: true, ...(Platform.OS === 'android' ? { channelId: 'live-game' } : {}) },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: Math.round(wait / 1000), repeats: false },
      });
    }
  } catch { /* best effort: the in-app prompt still appears */ }
}

/** Strong feedback for the scorekeeper: long vibration and (if the phone has a Hebrew voice) a spoken call. */
export function ring(kind, speak = true) {
  const a = ALERTS[kind];
  try {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {}), 500);
    if (speak && a) Speech.speak(a.say, { language: 'he-IL', rate: 0.95, pitch: 1.05 });
  } catch { /* optional */ }
}
