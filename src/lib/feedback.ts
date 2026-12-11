import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { play } from './sound';

const haptics = Platform.OS === 'ios' || Platform.OS === 'android';
const h = (fn: () => Promise<void>) => {
  if (haptics) fn().catch(() => {});
};

/** Botones normales: solo vibración ligera. */
export function tap() {
  h(() => Haptics.selectionAsync());
}

/** Elegir una opción o ficha: vibración + clic suave. */
export function select() {
  tap();
  play('tap', 0.6);
}

export function success() {
  h(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
  play('correct');
}

export function miss() {
  h(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
  play('wrong');
}

export function pop() {
  h(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
  play('pop');
}

export function combo() {
  play('combo');
}

export function whoosh() {
  play('whoosh', 0.7);
}

export function unlock() {
  h(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
  play('unlock');
}

export function celebrate() {
  play('complete');
  if (!haptics) return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
  setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}), 180);
}
