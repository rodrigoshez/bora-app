import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Bridge } from '@/content/types';
import { tap } from '@/lib/feedback';
import { colors, radius } from '@/theme';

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

export function Option({ label, state, onPress, sub }: { label: string; state: OptionState; onPress: () => void; sub?: string }) {
  const palette = {
    idle: { bg: '#fff', border: colors.line, text: colors.ink },
    selected: { bg: colors.blueSoft, border: colors.blue, text: colors.blueDark },
    right: { bg: colors.greenSoft, border: colors.green, text: colors.greenDark },
    wrong: { bg: colors.orangeSoft, border: colors.orange, text: colors.orangeDark },
    disabled: { bg: '#F4EFE5', border: '#EDE5D5', text: '#B8AE9C' },
  }[state];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={state === 'disabled'}
      onPress={() => {
        tap();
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
  );
}

export function Chip({ label, onPress, ghost, disabled }: { label: string; onPress: () => void; ghost?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      disabled={disabled || ghost}
      onPress={() => {
        tap();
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
  tagText: { fontSize: 13, fontWeight: '800' },
  prompt: { fontSize: 22, fontWeight: '900', color: colors.ink, marginBottom: 16 },
  option: { borderWidth: 2, borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: 16 },
  optionText: { fontSize: 18, fontWeight: '700' },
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
  chipText: { fontSize: 18, fontWeight: '700', color: colors.ink },
});
