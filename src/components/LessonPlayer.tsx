import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp, SlideInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { PlanStep } from '@/engine/plan';
import { celebrate, miss, success } from '@/lib/feedback';
import { stopSpeaking } from '@/lib/speech';
import { colors, radius } from '@/theme';
import { Button } from './Button';
import { Confetti } from './Confetti';
import { Mascot } from './Mascot';
import { ProgressBar } from './ProgressBar';
import { Build } from './exercises/Build';
import { Choice, Fill } from './exercises/Choice';
import { Dialogue } from './exercises/Dialogue';
import { Match } from './exercises/Match';
import type { Result } from './exercises/shared';
import { Speak } from './exercises/Speak';
import { Teach, Tip } from './exercises/Teach';
import { TypeIn } from './exercises/TypeIn';

export type LessonSummary = {
  mistakes: number;
  graded: number;
  minutes: number;
  results: { itemId: string; correct: boolean }[];
};

type Props = {
  steps: PlanStep[];
  onFinish: (s: LessonSummary) => number; // devuelve el XP ganado
  onExit: () => void;
  finishTitle?: string;
};

type QueueEntry = { step: PlanStep; key: string; retry: number };

// En portugués no se usa "¡".
const cheers = ['Isso aí!', 'Muito bem!', 'Mandou bem!', 'Perfeito!', 'Arrasou!', 'Boa!'];
const softFails = ['¡Casi!', 'Uy, por poquito', 'No pasa nada', '¡Ya casi!'];
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];

export function LessonPlayer({ steps, onFinish, onExit, finishTitle }: Props) {
  const [queue, setQueue] = useState<QueueEntry[]>(() => steps.map((step, i) => ({ step, key: `s${i}`, retry: 0 })));
  const [index, setIndex] = useState(0);
  const [checker, setChecker] = useState<(() => Result) | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [summary, setSummary] = useState<(LessonSummary & { xp: number }) | null>(null);
  const [streakRun, setStreakRun] = useState(0);

  const mistakes = useRef(0);
  const graded = useRef(0);
  const results = useRef<{ itemId: string; correct: boolean }[]>([]);
  const activeMs = useRef(0);
  const stepStart = useRef(0);

  const current = queue[index];

  const onReady = useCallback((fn: (() => Result) | null) => setChecker(() => fn), []);

  const advance = useCallback(() => {
    activeMs.current += Math.min(Date.now() - stepStart.current, 90_000);
    stepStart.current = Date.now();
    stopSpeaking();
    setResult(null);
    setChecker(null);
    if (index + 1 >= queue.length) {
      const s: LessonSummary = {
        mistakes: mistakes.current,
        graded: graded.current,
        minutes: Math.max(1, Math.round(activeMs.current / 6000) / 10),
        results: results.current,
      };
      const xp = onFinish(s);
      celebrate();
      setSummary({ ...s, xp });
    } else {
      setIndex(index + 1);
    }
  }, [index, queue.length, onFinish]);

  const handleResult = useCallback(
    (r: Result) => {
      if (r.silent) {
        advance();
        return;
      }
      graded.current += 1;
      if (current.step.itemId && current.retry === 0) results.current.push({ itemId: current.step.itemId, correct: r.ok });
      if (r.ok) {
        success();
        setStreakRun((n) => n + 1);
      } else {
        miss();
        mistakes.current += 1;
        setStreakRun(0);
        // Sin castigo: el ejercicio vuelve al final para que lo intentes otra vez.
        if (current.retry < 2) setQueue((q) => [...q, { ...current, key: `${current.key}r`, retry: current.retry + 1 }]);
      }
      setResult(r);
    },
    [advance, current],
  );

  useEffect(() => {
    stepStart.current = Date.now();
    return () => stopSpeaking();
  }, []);

  if (summary) return <Finish summary={summary} title={finishTitle} onExit={onExit} />;
  if (!current) return null;

  const { step } = current;
  const props = { onReady, locked: Boolean(result), onDone: handleResult };
  const isDialogue = step.kind === 'dialogue';
  const body = (() => {
    switch (step.kind) {
      case 'teach':
        return <Teach key={current.key} step={step} {...props} />;
      case 'tip':
        return <Tip key={current.key} step={step} {...props} />;
      case 'choice':
        return <Choice key={current.key} step={step} {...props} />;
      case 'fill':
        return <Fill key={current.key} step={step} {...props} />;
      case 'build':
      case 'listen':
        return <Build key={current.key} step={step} {...props} />;
      case 'type':
        return <TypeIn key={current.key} step={step} {...props} />;
      case 'match':
        return <Match key={current.key} step={step} {...props} />;
      case 'speak':
        return <Speak key={current.key} step={step} {...props} />;
      case 'dialogue':
        return <Dialogue key={current.key} step={step} {...props} />;
    }
  })();

  const silentStep = step.kind === 'teach' || step.kind === 'tip' || step.kind === 'speak' || step.kind === 'dialogue';

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={onExit} hitSlop={12} accessibilityLabel="Salir de la lección">
          <Text style={styles.close}>✕</Text>
        </Pressable>
        <ProgressBar value={index / queue.length} />
        {streakRun >= 3 ? (
          <Animated.Text entering={FadeInUp} style={styles.combo}>
            🔥{streakRun}
          </Animated.Text>
        ) : null}
      </View>
      {current.retry > 0 ? <Text style={styles.retry}>🔁 Otra oportunidad</Text> : null}

      {isDialogue ? (
        <View style={styles.bodyFlex}>{body}</View>
      ) : (
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Animated.View key={current.key} entering={FadeInDown.duration(260)}>
            {body}
          </Animated.View>
        </ScrollView>
      )}

      {result ? (
        <Animated.View entering={SlideInDown.duration(220)} style={[styles.sheet, { backgroundColor: result.ok ? colors.greenSoft : colors.orangeSoft }]}>
          <View style={styles.sheetHead}>
            <Mascot size={52} mood={result.ok ? 'cheer' : 'oops'} />
            <Text style={[styles.sheetTitle, { color: result.ok ? colors.greenDark : colors.orangeDark }]}>{result.ok ? pick(cheers) : pick(softFails)}</Text>
          </View>
          {!result.ok && result.answer ? (
            <Text style={styles.sheetText}>
              Respuesta: <Text style={{ fontWeight: '900' }}>{result.answer}</Text>
            </Text>
          ) : null}
          {result.note ? <Text style={styles.sheetNote}>{result.note}</Text> : null}
          {!result.ok ? <Text style={styles.sheetNote}>La verás otra vez al final de la lección.</Text> : null}
          <Button title="Continuar" variant={result.ok ? 'primary' : 'danger'} onPress={advance} />
        </Animated.View>
      ) : (
        <View style={styles.footer}>
          {step.kind === 'match' ? null : (
            <Button
              title={silentStep ? 'Continuar' : 'Comprobar'}
              disabled={!checker}
              onPress={() => checker && handleResult(checker())}
            />
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

function Finish({ summary, onExit, title }: { summary: LessonSummary & { xp: number }; onExit: () => void; title?: string }) {
  const accuracy = summary.graded ? Math.round(((summary.graded - summary.mistakes) / summary.graded) * 100) : 100;
  const perfect = summary.mistakes === 0;
  return (
    <SafeAreaView style={[styles.screen, styles.finish]}>
      <Confetti />
      <Mascot size={170} mood="cheer" />
      <Text style={styles.finishTitle}>{title ?? (perfect ? '¡Lección perfecta!' : '¡Lección completada!')}</Text>
      <Text style={styles.finishSub}>{perfect ? 'Ni un error. Tá voando! 🚀' : 'Cada error es una palabra que ya no se te va a olvidar.'}</Text>
      <View style={styles.stats}>
        <Stat label="XP" value={`+${summary.xp}`} color={colors.yellowDark} />
        <Stat label="Precisión" value={`${Math.max(0, accuracy)}%`} color={colors.green} />
        <Stat label="Minutos" value={`${summary.minutes}`} color={colors.blue} />
      </View>
      <Button title="Continuar" onPress={onExit} style={{ alignSelf: 'stretch' }} />
    </SafeAreaView>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <Animated.View entering={FadeInUp.delay(300)} style={[styles.stat, { borderColor: color }]}>
      <Text style={[styles.statLabel, { backgroundColor: color }]}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 6 },
  close: { fontSize: 26, color: colors.inkSoft, fontWeight: '700' },
  combo: { fontSize: 16, fontWeight: '900', color: colors.orange },
  retry: { marginHorizontal: 20, marginTop: 4, color: colors.orange, fontWeight: '800' },
  body: { padding: 20, paddingBottom: 40 },
  bodyFlex: { flex: 1, padding: 20, paddingBottom: 8 },
  footer: { padding: 20, paddingTop: 8 },
  sheet: { padding: 20, gap: 10, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sheetTitle: { fontSize: 24, fontWeight: '900' },
  sheetText: { fontSize: 17, color: colors.ink, fontWeight: '600' },
  sheetNote: { fontSize: 15, color: colors.inkSoft, fontWeight: '600' },
  finish: { alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  finishTitle: { fontSize: 30, fontWeight: '900', color: colors.ink, textAlign: 'center' },
  finishSub: { fontSize: 17, fontWeight: '600', color: colors.inkSoft, textAlign: 'center' },
  stats: { flexDirection: 'row', gap: 12, marginVertical: 16 },
  stat: { borderWidth: 2, borderRadius: radius.md, overflow: 'hidden', minWidth: 96, alignItems: 'center', backgroundColor: '#fff' },
  statLabel: { color: '#fff', fontWeight: '900', fontSize: 13, paddingVertical: 4, alignSelf: 'stretch', textAlign: 'center', textTransform: 'uppercase' },
  statValue: { fontSize: 24, fontWeight: '900', paddingVertical: 10 },
});
