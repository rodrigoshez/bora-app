import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Step } from '@/content/types';
import { check, shuffle } from '@/engine/text';
import { speak } from '@/lib/speech';
import { colors, fonts } from '@/theme';
import { SpeakButton } from '../SpeakButton';
import { Chip, Prompt, type ExerciseProps } from './shared';

type BuildStep = Extract<Step, { kind: 'build' }> | Extract<Step, { kind: 'listen' }>;

/** Palabras sin signos de puntuación, respetando mayúsculas. */
const words = (s: string) =>
  s
    .replace(/[.,!?¿¡;:"“”…()]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

/**
 * Ordena las fichas para formar la frase en portugués.
 * En modo "listen" solo escuchas el audio (sin ver la traducción).
 */
export function Build({ step, onReady, locked }: ExerciseProps<BuildStep>) {
  const listenMode = step.kind === 'listen';
  const tiles = useMemo(() => {
    const target = words(step.pt);
    const lower = new Set(target.map((w) => w.toLowerCase()));
    const extra = (step.extra ?? []).flatMap(words).filter((w) => !lower.has(w.toLowerCase()));
    return shuffle([...target, ...extra]).map((w, i) => ({ w, i }));
  }, [step]);
  const [chosen, setChosen] = useState<number[]>([]);

  useEffect(() => {
    if (listenMode) speak(step.pt);
  }, [step, listenMode]);

  useEffect(() => {
    const answer = chosen.map((i) => tiles[i].w).join(' ');
    onReady(chosen.length ? () => ({ ok: check(answer, [step.pt]) !== 'wrong', answer: step.pt, note: listenMode ? step.es : undefined }) : null);
  }, [chosen, tiles, step, onReady, listenMode]);

  return (
    <View>
      <Prompt>{listenMode ? 'Escucha y escribe lo que oyes' : 'Traduce al portugués'}</Prompt>
      {listenMode ? (
        <View style={styles.listen}>
          <SpeakButton text={step.pt} size="lg" />
          <SpeakButton text={step.pt} speed="slow" label="Escuchar lento" />
        </View>
      ) : (
        <Text style={styles.es}>{step.es}</Text>
      )}

      <View style={styles.answer}>
        {chosen.map((i) => (
          <Chip key={i} label={tiles[i].w} disabled={locked} onPress={() => setChosen((c) => c.filter((x) => x !== i))} />
        ))}
      </View>

      <View style={styles.bank}>
        {tiles.map((t, i) => (
          <Chip key={t.i} label={t.w} ghost={chosen.includes(i)} disabled={locked} onPress={() => setChosen((c) => [...c, i])} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  es: { fontSize: 22, fontFamily: fonts.w700, color: colors.ink, marginBottom: 12 },
  listen: { flexDirection: 'row', alignItems: 'flex-end', gap: 16, marginBottom: 12, alignSelf: 'center' },
  answer: {
    minHeight: 112,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignContent: 'flex-start',
    paddingVertical: 12,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.line,
    marginBottom: 20,
  },
  bank: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
});
