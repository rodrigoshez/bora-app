import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Step } from '@/content/types';
import { shuffle } from '@/engine/text';
import { miss, success } from '@/lib/feedback';
import { speak } from '@/lib/speech';
import { Option, Prompt, type ExerciseProps } from './shared';

/** Une cada frase en portugués con su traducción. */
export function Match({ step, onDone }: ExerciseProps<Extract<Step, { kind: 'match' }>>) {
  const left = useMemo(() => shuffle(step.pairs.map((p, i) => ({ text: p.pt, i }))), [step]);
  const right = useMemo(() => shuffle(step.pairs.map((p, i) => ({ text: p.es, i }))), [step]);
  const [selL, setSelL] = useState<number | null>(null);
  const [selR, setSelR] = useState<number | null>(null);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [wrong, setWrong] = useState<[number, number] | null>(null);

  /** Se llama al tocar una opción: cuando hay una de cada lado, se compara. */
  function select(l: number | null, r: number | null) {
    if (l === null || r === null) {
      setSelL(l);
      setSelR(r);
      return;
    }
    if (l === r) {
      success();
      setDone((d) => new Set(d).add(l));
    } else {
      miss();
      setWrong([l, r]);
      setTimeout(() => setWrong(null), 600);
    }
    setSelL(null);
    setSelR(null);
  }

  useEffect(() => {
    if (done.size === step.pairs.length) {
      const t = setTimeout(() => onDone?.({ ok: true, silent: true }), 350);
      return () => clearTimeout(t);
    }
  }, [done, step, onDone]);

  const state = (i: number, sel: number | null, side: 0 | 1) => {
    if (done.has(i)) return 'disabled' as const;
    if (wrong && wrong[side] === i) return 'wrong' as const;
    return sel === i ? ('selected' as const) : ('idle' as const);
  };

  return (
    <View>
      <Prompt>Une las parejas</Prompt>
      <View style={styles.cols}>
        <View style={styles.col}>
          {left.map((l) => (
            <Option
              key={l.i}
              label={l.text}
              state={state(l.i, selL, 0)}
              onPress={() => {
                speak(l.text);
                select(l.i, selR);
              }}
            />
          ))}
        </View>
        <View style={styles.col}>
          {right.map((r) => (
            <Option key={r.i} label={r.text} state={state(r.i, selR, 1)} onPress={() => select(selL, r.i)} />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cols: { flexDirection: 'row', gap: 12 },
  col: { flex: 1, gap: 10 },
});
