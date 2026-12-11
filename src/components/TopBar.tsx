import { StyleSheet, Text, View } from 'react-native';
import { stats } from '@/engine/progress';
import { useAppState } from '@/lib/store';
import { colors, radius } from '@/theme';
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
        <Pill emoji="🇧🇷" text="A1" color={colors.green} />
        <Pill emoji="🔥" text={`${s.streak}`} color={s.streak > 0 ? colors.orange : colors.lockedDark} />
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

function Pill({ emoji, text, color }: { emoji: string; text: string; color: string }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.pillEmoji}>{emoji}</Text>
      <Text style={[styles.pillText, { color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingBottom: 12, gap: 10, backgroundColor: colors.bg, borderBottomWidth: 2, borderColor: colors.line },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.pill },
  pillEmoji: { fontSize: 20 },
  pillText: { fontSize: 17, fontWeight: '900' },
  goal: { gap: 6 },
  goalText: { fontSize: 14, fontWeight: '800', color: colors.inkSoft },
});
