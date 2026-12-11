import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius } from '@/theme';
import { Mascot, type Mood } from './Mascot';

/** Tuca hablando: mascota a la izquierda y globo de diálogo a la derecha. */
export function Bubble({ children, mood = 'happy', size = 84, talk }: { children: ReactNode; mood?: Mood; size?: number; talk?: boolean }) {
  return (
    <View style={styles.row}>
      <Mascot size={size} mood={mood} talk={talk} />
      <View style={styles.bubble}>
        <View style={styles.tail} />
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bubble: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    padding: 14,
  },
  tail: {
    position: 'absolute',
    left: -9,
    top: '50%',
    marginTop: -8,
    width: 16,
    height: 16,
    backgroundColor: '#fff',
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.line,
    transform: [{ rotate: '45deg' }],
  },
});
