import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import type { Bridge } from '@/content/types';
import { select } from '@/lib/feedback';
import { colors, radius, fonts } from '@/theme';

export type Result = {
  ok: boolean;
  /** Pasos que no se califican (explicaciones, diálogos…). */
  silent?: boolean;
  /** Respuesta correcta para mostrar si fallaste. */
  answer?: string;
  /** Explicación extra. */
  note?: string;
};

/** Cada ejercicio avisa cuándo ya se puede comprobar, pasando la función que califica. */
export type ExerciseProps<S> = {
  step: S;
  onReady: (check: (() => Result) | null) => void;
  /** Para pasos que terminan solos (parejas, diálogo). */
  onDone?: (r: Result) => void;
  locked: boolean;
};

export const bridgeInfo: Record<Bridge, { emoji: string; label: string; color: string; soft: string }> = {
  facil: { emoji: '🟢', label: 'Esto ya lo sabes', color: colors.greenDark, soft: colors.greenSoft },
  trampa: { emoji: '🔴', label: '¡Trampa!', color: '#C2410C', soft: colors.orangeSoft },
  sonido: { emoji: '🎧', label: 'Sonido nuevo', color: colors.blueDark, soft: colors.blueSoft },
  cultura: { emoji: '🇧🇷', label: 'Así se dice en Brasil', color: '#A16207', soft: colors.yellowSoft },
  gramatica: { emoji: '🧩', label: 'Regla clave', color: colors.purpleDark, soft: colors.purpleSoft },
};

export function BridgeTag({ bridge }: { bridge: Bridge }) {
  const b = bridgeInfo[bridge];
  return (
    <View style={[styles.tag, { backgroundColor: b.soft }]}>
      <Text style={[styles.tagText, { color: b.color }]}>
        {b.emoji} {b.label}
      </Text>
    </View>
  );
}

export function Prompt({ children }: { children: ReactNode }) {
  return <Text style={styles.prompt}>{children}</Text>;
}

type OptionState = 'idle' | 'selected' | 'right' | 'wrong' | 'disabled';

/** Tiembla cuando está mal, rebota cuando está bien y se "hunde" al tocarla. */
function useJuice(state: OptionState) {
  const x = useSharedValue(0);
  const scale = useSharedValue(1);
  useEffect(() => {
    if (state === 'wrong') {
      x.value = withSequence(
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 70 }),
        withTiming(-7, { duration: 60 }),
        withTiming(7, { duration: 60 }),
        withTiming(0, { duration: 50 }),
      );
    }
    if (state === 'right') scale.value = withSequence(withSpring(1.07, { damping: 6, stiffness: 400 }), withSpring(1));
    if (state === 'selected') scale.value = withSequence(withTiming(0.95, { duration: 70 }), withSpring(1, { damping: 8 }));
  }, [state, x, scale]);
  return useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { scale: scale.value }] }));
}

export function Option({ label, state, onPress, sub }: { label: string; state: OptionState; onPress: () => void; sub?: string }) {
  const palette = {
    idle: { bg: '#fff', border: colors.line, text: colors.ink },
    selected: { bg: colors.blueSoft, border: colors.blue, text: colors.blueDark },
    right: { bg: colors.greenSoft, border: colors.green, text: colors.greenDark },
    wrong: { bg: colors.orangeSoft, border: colors.orange, text: colors.orangeDark },
    disabled: { bg: '#F4EFE5', border: '#EDE5D5', text: '#B8AE9C' },
  }[state];
  const juice = useJuice(state);
  return (
    <Animated.View style={juice}>
      <Pressable
        accessibilityRole="button"
        disabled={state === 'disabled'}
        onPress={() => {
          select();
          onPress();
        }}
      >
        {({ pressed }) => (
          <View
            style={[
              styles.option,
              { backgroundColor: palette.bg, borderColor: palette.border, transform: [{ translateY: pressed ? 2 : 0 }], borderBottomWidth: pressed ? 2 : 4 },
            ]}
          >
            <Text style={[styles.optionText, { color: palette.text }]}>{label}</Text>
            {sub ? <Text style={styles.optionSub}>{sub}</Text> : null}
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

export function Chip({ label, onPress, ghost, disabled }: { label: string; onPress: () => void; ghost?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      disabled={disabled || ghost}
      onPress={() => {
        select();
        onPress();
      }}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.chip,
            ghost && styles.chipGhost,
            { transform: [{ translateY: pressed ? 2 : 0 }], borderBottomWidth: ghost ? 2 : pressed ? 2 : 4 },
          ]}
        >
          <Text style={[styles.chipText, ghost && { color: 'transparent' }]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  tag: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  tagText: { fontSize: 13, fontFamily: fonts.w800 },
  prompt: { fontSize: 22, fontFamily: fonts.w900, color: colors.ink, marginBottom: 16 },
  option: { borderWidth: 2, borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: 16 },
  optionText: { fontSize: 18, fontFamily: fonts.w700 },
  optionSub: { fontSize: 14, color: colors.inkSoft, marginTop: 2 },
  chip: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: radius.sm,
    paddingVertical: 9,
    paddingHorizontal: 13,
  },
  chipGhost: { backgroundColor: '#EFE7D6', borderColor: '#EFE7D6' },
  chipText: { fontSize: 18, fontFamily: fonts.w700, color: colors.ink },
});
