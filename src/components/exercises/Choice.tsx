import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Step } from '@/content/types';
import { shuffle } from '@/engine/text';
import { speak } from '@/lib/speech';
import { colors, radius, fonts } from '@/theme';
import { SpeakButton } from '../SpeakButton';
import { Option, Prompt, type ExerciseProps } from './shared';

type ChoiceStep = Extract<Step, { kind: 'choice' }>;
type FillStep = Extract<Step, { kind: 'fill' }>;

/** Opción múltiple. La primera opción del contenido es la correcta. */
export function Choice({ step, onReady, locked }: ExerciseProps<ChoiceStep>) {
  const options = useMemo(() => shuffle(step.options), [step]);
  const [picked, setPicked] = useState<string | null>(null);
  const correct = step.options[0];

  useEffect(() => {
    if (step.qLang === 'pt') speak(step.q);
  }, [step]);

  useEffect(() => {
    onReady(picked ? () => ({ ok: picked === correct, answer: correct, note: step.why }) : null);
  }, [picked, correct, step, onReady]);

  return (
    <View>
      <Prompt>{step.qLang === 'pt' ? '¿Qué significa?' : '¿Cómo se dice en portugués?'}</Prompt>
      <View style={styles.q}>
        {step.qLang === 'pt' ? <SpeakButton text={step.q} /> : null}
        <Text style={styles.qText}>{step.q}</Text>
      </View>
      <View style={{ gap: 12 }}>
        {options.map((o) => (
          <Option
            key={o}
            label={o}
            onPress={() => {
              setPicked(o);
              if (step.qLang === 'es') speak(o);
            }}
            state={locked ? (o === correct ? 'right' : o === picked ? 'wrong' : 'disabled') : o === picked ? 'selected' : 'idle'}
          />
        ))}
      </View>
    </View>
  );
}

/** Completa el hueco (___) de una frase. */
export function Fill({ step, onReady, locked }: ExerciseProps<FillStep>) {
  const options = useMemo(() => shuffle(step.options), [step]);
  const [picked, setPicked] = useState<string | null>(null);
  const correct = step.options[0];
  const [before, after] = step.pt.split('___');

  useEffect(() => {
    onReady(picked ? () => ({ ok: picked === correct, answer: step.pt.replace('___', correct), note: step.why }) : null);
  }, [picked, correct, step, onReady]);

  return (
    <View>
      <Prompt>Completa la frase</Prompt>
      <View style={styles.sentence}>
        <Text style={styles.sentenceText}>
          {before}
          <Text style={[styles.blank, picked ? styles.blankFilled : null]}>{picked ?? '_____'}</Text>
          {after}
        </Text>
        <Text style={styles.es}>{step.es}</Text>
      </View>
      <View style={styles.row}>
        {options.map((o) => (
          <View key={o} style={{ flexGrow: 1 }}>
            <Option
              label={o}
              onPress={() => setPicked(o)}
              state={locked ? (o === correct ? 'right' : o === picked ? 'wrong' : 'disabled') : o === picked ? 'selected' : 'idle'}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  q: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  qText: { fontSize: 24, fontFamily: fonts.w800, color: colors.ink, flexShrink: 1 },
  sentence: { backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, padding: 18, marginBottom: 24, gap: 8 },
  sentenceText: { fontSize: 24, fontFamily: fonts.w800, color: colors.ink, lineHeight: 36 },
  blank: { color: colors.inkSoft },
  blankFilled: { color: colors.blue, textDecorationLine: 'underline' },
  es: { fontSize: 16, color: colors.inkSoft, fontFamily: fonts.w600 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
