import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { pronunciationLegend } from '@/content/pronunciation';
import { tap } from '@/lib/feedback';
import { colors, fonts, radius } from '@/theme';

/** ¿Es una sílaba fuerte? (escrita toda en mayúsculas) */
const isStressed = (s: string) => /\p{L}/u.test(s) && s === s.toUpperCase() && s !== s.toLowerCase();

/** Pronunciación escrita con la sílaba fuerte resaltada. */
export function SayText({ say, size = 20 }: { say: string; size?: number }) {
  const parts = say.split(/([\s\-…,/]+)/);
  return (
    <Text style={[styles.say, { fontSize: size }]}>
      {parts.map((p, i) => (
        <Text key={i} style={isStressed(p) ? styles.stress : undefined}>
          {p}
        </Text>
      ))}
    </Text>
  );
}

/** Bloque "Se dice: …" con la leyenda desplegable. */
export function Pronunciation({ say }: { say: string }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.box}>
      <View style={styles.row}>
        <Text style={styles.label}>🗣️ Se dice</Text>
        <Pressable
          hitSlop={8}
          onPress={() => {
            tap();
            setOpen((o) => !o);
          }}
        >
          <Text style={styles.help}>{open ? 'Ocultar' : '¿Cómo leo esto?'}</Text>
        </Pressable>
      </View>
      <SayText say={say} />
      {open ? (
        <View style={styles.legend}>
          {pronunciationLegend.map((l) => (
            <View key={l.sign} style={styles.legendRow}>
              <Text style={styles.sign}>{l.sign}</Text>
              <Text style={styles.meaning}>{l.meaning}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.purpleSoft, borderRadius: radius.md, padding: 12, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 13, fontFamily: fonts.w900, color: colors.purpleDark, textTransform: 'uppercase', letterSpacing: 0.8 },
  help: { fontSize: 13, fontFamily: fonts.w800, color: colors.purple, textDecorationLine: 'underline' },
  say: { fontFamily: fonts.w700, color: colors.ink, letterSpacing: 0.3 },
  stress: { fontFamily: fonts.w900, color: colors.purpleDark },
  legend: { marginTop: 6, gap: 6, borderTopWidth: 1, borderColor: 'rgba(98,54,201,0.15)', paddingTop: 8 },
  legendRow: { flexDirection: 'row', gap: 10, alignItems: 'baseline' },
  sign: { width: 84, fontSize: 15, fontFamily: fonts.w900, color: colors.purpleDark },
  meaning: { flex: 1, fontSize: 14, fontFamily: fonts.w600, color: colors.ink },
});
