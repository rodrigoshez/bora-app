import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  SlideInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { PlanStep } from '@/engine/plan';
import { celebrate, combo, miss, success } from '@/lib/feedback';
import { stopSpeaking } from '@/lib/speech';
import { colors, radius, fonts } from '@/theme';
import { Burst } from './Burst';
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
        const run = streakRun + 1;
        // Rachas de aciertos: sonido especial en 3, 5, 10…
        if (run === 3 || run === 5 || run % 10 === 0) combo();
        else success();
        setStreakRun(run);
      } else {
        miss();
        mistakes.current += 1;
        setStreakRun(0);
        // Sin castigo: el ejercicio vuelve al final para que lo intentes otra vez.
        if (current.retry < 2) setQueue((q) => [...q, { ...current, key: `${current.key}r`, retry: current.retry + 1 }]);
      }
      setResult(r);
    },
    [advance, current, streakRun],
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
          <Animated.Text key={streakRun} entering={ZoomIn.springify().damping(8)} style={styles.combo}>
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
            <View>
              <Mascot size={56} mood={result.ok ? 'cheer' : 'oops'} />
              {result.ok ? <Burst /> : null}
            </View>
            <Text style={[styles.sheetTitle, { color: result.ok ? colors.greenDark : colors.orangeDark }]}>{result.ok ? pick(cheers) : pick(softFails)}</Text>
          </View>
          {!result.ok && result.answer ? (
            <Text style={styles.sheetText}>
              Respuesta: <Text style={{ fontFamily: fonts.w900 }}>{result.answer}</Text>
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
  const xp = useCountUp(summary.xp, 900);
  const glow = useSharedValue(0);
  useEffect(() => {
    glow.value = withRepeat(withSequence(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad) }), withTiming(0, { duration: 1400 })), -1);
  }, [glow]);
  const halo = useAnimatedStyle(() => ({ opacity: 0.6 + glow.value * 0.4, transform: [{ scale: 1 + glow.value * 0.12 }] }));

  return (
    <SafeAreaView style={[styles.screen, styles.finish]}>
      <Confetti />
      <View style={styles.hero}>
        <Animated.View style={[styles.halo, halo]} />
        <Animated.View entering={ZoomIn.springify().damping(9)}>
          <Mascot size={170} mood="cheer" />
        </Animated.View>
      </View>
      <Animated.Text entering={FadeInDown.delay(250)} style={styles.finishTitle}>
        {title ?? (perfect ? '¡Lección perfecta!' : '¡Lección completada!')}
      </Animated.Text>
      <Animated.Text entering={FadeInDown.delay(400)} style={styles.finishSub}>
        {perfect ? 'Ni un error. Tá voando! 🚀' : 'Cada error es una palabra que ya no se te va a olvidar.'}
      </Animated.Text>
      <View style={styles.stats}>
        <Stat label="XP" value={`+${xp}`} color={colors.yellowDark} delay={600} />
        <Stat label="Precisión" value={`${Math.max(0, accuracy)}%`} color={colors.green} delay={800} />
        <Stat label="Minutos" value={`${summary.minutes}`} color={colors.blue} delay={1000} />
      </View>
      <Animated.View entering={FadeInUp.delay(1200)} style={{ alignSelf: 'stretch' }}>
        <Button title="Continuar" onPress={onExit} />
      </Animated.View>
    </SafeAreaView>
  );
}

/** Número que sube desde 0 hasta `to`. */
function useCountUp(to: number, ms: number) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const start = Date.now() + 600;
    const id = setInterval(() => {
      const t = Math.min(1, Math.max(0, (Date.now() - start) / ms));
      setN(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t >= 1) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, [to, ms]);
  return n;
}

function Stat({ label, value, color, delay }: { label: string; value: string; color: string; delay: number }) {
  return (
    <Animated.View entering={ZoomIn.delay(delay).springify().damping(10)} style={[styles.stat, { borderColor: color }]}>
      <Text style={[styles.statLabel, { backgroundColor: color }]}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 6 },
  close: { fontSize: 26, color: colors.inkSoft, fontFamily: fonts.w700 },
  combo: { fontSize: 16, fontFamily: fonts.w900, color: colors.orange },
  retry: { marginHorizontal: 20, marginTop: 4, color: colors.orange, fontFamily: fonts.w800 },
  body: { padding: 20, paddingBottom: 40 },
  bodyFlex: { flex: 1, padding: 20, paddingBottom: 8 },
  footer: { padding: 20, paddingTop: 8 },
  sheet: { padding: 20, gap: 10, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sheetTitle: { fontSize: 24, fontFamily: fonts.w900 },
  sheetText: { fontSize: 17, color: colors.ink, fontFamily: fonts.w600 },
  sheetNote: { fontSize: 15, color: colors.inkSoft, fontFamily: fonts.w600 },
  finish: { alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  hero: { alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: colors.yellowSoft },
  finishTitle: { fontSize: 30, fontFamily: fonts.w900, color: colors.ink, textAlign: 'center' },
  finishSub: { fontSize: 17, fontFamily: fonts.w600, color: colors.inkSoft, textAlign: 'center' },
  stats: { flexDirection: 'row', gap: 12, marginVertical: 16 },
  stat: { borderWidth: 2, borderRadius: radius.md, overflow: 'hidden', minWidth: 96, alignItems: 'center', backgroundColor: '#fff' },
  statLabel: { color: '#fff', fontFamily: fonts.w900, fontSize: 13, paddingVertical: 4, alignSelf: 'stretch', textAlign: 'center', textTransform: 'uppercase' },
  statValue: { fontSize: 24, fontFamily: fonts.w900, paddingVertical: 10 },
});
