import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Item, Step } from '@/content/types';
import { speak } from '@/lib/speech';
import { colors, radius, fonts } from '@/theme';
import { Pronunciation } from '../Pronunciation';
import { SpeakButton } from '../SpeakButton';
import { BridgeTag, bridgeInfo, type ExerciseProps } from './shared';

/** Presenta una palabra o frase nueva. */
export function Teach({ step, onReady }: ExerciseProps<{ kind: 'teach'; item: Item }>) {
  const { item } = step;
  useEffect(() => {
    onReady(() => ({ ok: true, silent: true }));
    speak(item.pt);
  }, [item, onReady]);

  return (
    <View style={{ gap: 18 }}>
      <Text style={styles.kicker}>✨ Nueva palabra</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <SpeakButton text={item.pt} size="lg" />
          <View style={{ flex: 1 }}>
            <Text style={styles.pt}>{item.pt}</Text>
            <Text style={styles.es}>{item.es}</Text>
          </View>
        </View>
        <View style={styles.slow}>
          <SpeakButton text={item.pt} speed="slow" label="Escuchar lento" />
          <Text style={styles.slowText}>Escuchar lento</Text>
        </View>
        {item.say ? <Pronunciation say={item.say} /> : null}
      </View>
      {item.note ? (
        <View style={[styles.note, { backgroundColor: item.bridge ? bridgeInfo[item.bridge].soft : colors.yellowSoft }]}>
          {item.bridge ? <BridgeTag bridge={item.bridge} /> : null}
          <Text style={styles.noteText}>{item.note}</Text>
        </View>
      ) : null}
    </View>
  );
}

/** Explicación corta con ejemplos que se pueden escuchar. */
export function Tip({ step, onReady }: ExerciseProps<Extract<Step, { kind: 'tip' }>>) {
  useEffect(() => onReady(() => ({ ok: true, silent: true })), [step, onReady]);
  const b = bridgeInfo[step.bridge];
  return (
    <View style={{ gap: 16 }}>
      <BridgeTag bridge={step.bridge} />
      <Text style={styles.tipTitle}>{step.title}</Text>
      <View style={[styles.tipBody, { borderColor: b.soft }]}>
        <Text style={styles.tipText}>{step.body}</Text>
      </View>
      {step.examples?.map((e) => (
        <View key={e.pt} style={styles.example}>
          <SpeakButton text={e.pt} />
          <View style={{ flex: 1 }}>
            <Text style={styles.exPt}>{e.pt}</Text>
            <Text style={styles.exEs}>{e.es}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  kicker: { fontSize: 15, fontFamily: fonts.w900, color: colors.purple, textTransform: 'uppercase', letterSpacing: 1 },
  card: { backgroundColor: '#fff', borderRadius: radius.lg, borderWidth: 2, borderColor: colors.line, padding: 18, gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  pt: { fontSize: 28, fontFamily: fonts.w900, color: colors.ink },
  es: { fontSize: 18, fontFamily: fonts.w600, color: colors.inkSoft, marginTop: 4 },
  slow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  slowText: { fontSize: 15, fontFamily: fonts.w700, color: colors.blue },
  note: { borderRadius: radius.md, padding: 14, gap: 8 },
  noteText: { fontSize: 17, fontFamily: fonts.w600, color: colors.ink, lineHeight: 24 },
  tipTitle: { fontSize: 26, fontFamily: fonts.w900, color: colors.ink },
  tipBody: { backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 2, padding: 16 },
  tipText: { fontSize: 17, lineHeight: 26, color: colors.ink, fontFamily: fonts.w500 },
  example: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: '#fff', borderRadius: radius.md, padding: 12, borderWidth: 2, borderColor: colors.line },
  exPt: { fontSize: 18, fontFamily: fonts.w800, color: colors.ink },
  exEs: { fontSize: 15, color: colors.inkSoft, fontFamily: fonts.w600 },
});
