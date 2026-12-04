import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export const isWeb = Platform.OS === 'web';

export const haptic = {
  tap: () => !isWeb && Haptics.selectionAsync().catch(() => {}),
  success: () => !isWeb && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}),
};

/** Daily gentle reminder. Uses the user's chosen time. No-op on web. */
export async function scheduleReminder(hour: number, minute: number, name: string) {
  if (isWeb) return;
  const N = await import('expo-notifications');
  const perm = await N.requestPermissionsAsync();
  if (!perm.granted) return false;
  await N.cancelAllScheduledNotificationsAsync();
  await N.scheduleNotificationAsync({
    content: { title: '🪔 Time to light your diya', body: `One line is enough, ${name}.` },
    trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour, minute },
  });
  return true;
}

export async function cancelReminder() {
  if (isWeb) return;
  const N = await import('expo-notifications');
  await N.cancelAllScheduledNotificationsAsync();
}

export async function biometricUnlock(): Promise<boolean> {
  if (isWeb) return true;
  const LA = await import('expo-local-authentication');
  const has = await LA.hasHardwareAsync();
  const enrolled = await LA.isEnrolledAsync();
  if (!has || !enrolled) return true; // nothing to check against: let the user in
  const r = await LA.authenticateAsync({ promptMessage: 'Unlock your diary' });
  return r.success;
}
