import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { currentLevel } from '@/content';
import { stats } from '@/engine/progress';
import { useAppState } from '@/lib/store';
import { colors, radius, fonts } from '@/theme';
import { ProgressBar } from './ProgressBar';

/** Racha, XP y avance de la meta diaria. */
export function TopBar() {
  const state = useAppState();
  const s = stats(state);
  const goal = state.profile.goal;
  const done = s.minutesToday >= goal;
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Pill emoji="🇧🇷" text={currentLevel(state.completed)} color={colors.green} />
        <Pill emoji="🔥" text={`${s.streak}`} color={s.streak > 0 ? colors.orange : colors.lockedDark} alive={s.streak > 0} dim={s.streak === 0} />
        <Pill emoji="⭐" text={`${state.xp}`} color={colors.yellowDark} />
        <Pill emoji="🧠" text={`${s.words}`} color={colors.purple} />
      </View>
      <View style={styles.goal}>
        <Text style={styles.goalText}>{done ? '🎯 ¡Meta del día cumplida!' : `🎯 Hoy: ${Math.floor(s.minutesToday)} / ${goal} min`}</Text>
        <View style={{ flexDirection: 'row' }}>
          <ProgressBar value={s.minutesToday / goal} color={done ? colors.green : colors.yellow} height={12} />
        </View>
      </View>
    </View>
  );
}

function Pill({ emoji, text, color, alive, dim }: { emoji: string; text: string; color: string; alive?: boolean; dim?: boolean }) {
  // La flama "respira" cuando tienes racha activa.
  const s = useSharedValue(1);
  useEffect(() => {
    if (alive) s.value = withRepeat(withSequence(withTiming(1.18, { duration: 700 }), withTiming(1, { duration: 700 })), -1);
  }, [alive, s]);
  const flame = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <View style={styles.pill}>
      <Animated.Text style={[styles.pillEmoji, dim && { opacity: 0.35 }, flame]}>{emoji}</Animated.Text>
      <Text style={[styles.pillText, { color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingBottom: 12, gap: 10, backgroundColor: colors.bg, borderBottomWidth: 2, borderColor: colors.line },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.pill },
  pillEmoji: { fontSize: 20 },
  pillText: { fontSize: 17, fontFamily: fonts.w900 },
  goal: { gap: 6 },
  goalText: { fontSize: 14, fontFamily: fonts.w800, color: colors.inkSoft },
});
