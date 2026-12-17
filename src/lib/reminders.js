import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

const ID = 'next-match-reminder';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

/** One local reminder an hour before the next match (cancels only its own previous reminder). */
export async function scheduleMatchReminder(matchAt) {
  if (Platform.OS === 'web' || !matchAt) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(ID).catch(() => {});
    const at = new Date(matchAt.getTime() - 60 * 60 * 1000);
    if (at <= new Date()) return;
    const perm = await Notifications.getPermissionsAsync();
    if (perm.status !== 'granted') {
      const req = await Notifications.requestPermissionsAsync();
      if (req.status !== 'granted') return;
    }
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', { name: 'default', importance: Notifications.AndroidImportance.MAX });
    }
    await Notifications.scheduleNotificationAsync({
      identifier: ID,
      content: { title: 'משחק הפנטזי הבא מתקרב!', body: "צפה בפרטים במסך 'משחק הצ'כונה הבא'" },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
    });
  } catch { /* reminders are best effort */ }
}
