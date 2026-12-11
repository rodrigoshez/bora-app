import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import type { DialogueOption, Step } from '@/content/types';
import { shuffle } from '@/engine/text';
import { miss, success } from '@/lib/feedback';
import { speak } from '@/lib/speech';
import { colors, radius, fonts } from '@/theme';
import { SpeakButton } from '../SpeakButton';
import { Option, type ExerciseProps } from './shared';

type DialogueStep = Extract<Step, { kind: 'dialogue' }>;
type Bubble = { who: 'npc' | 'me'; pt: string; es: string };

/** Conversación completa: lees/escuchas al personaje y eliges qué contestar. */
export function Dialogue({ step, onReady }: ExerciseProps<DialogueStep>) {
  const [pos, setPos] = useState(0);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [wrong, setWrong] = useState<Record<string, string>>({});
  const [showEs, setShowEs] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);

  const line = step.lines[pos];
  const options = useMemo(() => (line?.who === 'me' ? shuffle(line.options) : []), [line]);

  // Avanza solo por las líneas del personaje.
  useEffect(() => {
    if (!line) {
      onReady(() => ({ ok: true, silent: true }));
      return;
    }
    onReady(null);
    if (line.who === 'npc') {
      const t = setTimeout(() => {
        setBubbles((b) => [...b, { who: 'npc', pt: line.pt, es: line.es }]);
        speak(line.pt, 'normal', () => {});
        setPos((p) => p + 1);
      }, bubbles.length ? 700 : 200);
      return () => clearTimeout(t);
    }
  }, [line, onReady, bubbles.length]);

  useEffect(() => {
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
  }, [bubbles, pos]);

  function choose(o: DialogueOption) {
    if (o.ok) {
      success();
      setWrong({});
      setBubbles((b) => [...b, { who: 'me', pt: o.pt, es: o.es }]);
      speak(o.pt);
      setPos((p) => p + 1);
    } else {
      miss();
      setWrong((w) => ({ ...w, [o.pt]: o.why ?? 'Esa no encaja aquí. ¡Intenta otra!' }));
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.title}>🎬 {step.title}</Text>
      <Text style={styles.scene}>{step.scene}</Text>
      <Text style={styles.toggle} onPress={() => setShowEs((s) => !s)}>
        {showEs ? '🙈 Ocultar traducción' : '👀 Ver traducción'}
      </Text>

      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingBottom: 12 }}>
        {bubbles.map((b, i) => (
          <Animated.View key={i} entering={FadeInDown.duration(250)} style={[styles.bubbleRow, b.who === 'me' && { justifyContent: 'flex-end' }]}>
            {b.who === 'npc' ? <Text style={styles.avatar}>🧑🏽</Text> : null}
            <View style={[styles.bubble, b.who === 'me' ? styles.me : styles.npc]}>
              <View style={styles.bubbleHead}>
                <Text style={[styles.bubblePt, b.who === 'me' && { color: '#fff' }]}>{b.pt}</Text>
                {b.who === 'npc' ? <SpeakButton text={b.pt} /> : null}
              </View>
              {showEs ? <Text style={[styles.bubbleEs, b.who === 'me' && { color: '#E0ECFF' }]}>{b.es}</Text> : null}
            </View>
          </Animated.View>
        ))}
        {!line ? <Text style={styles.end}>🎉 ¡Conversación completada!</Text> : null}
      </ScrollView>

      {line?.who === 'me' ? (
        <View style={{ gap: 8 }}>
          <Text style={styles.your}>Tu turno:</Text>
          {options.map((o) => (
            <View key={o.pt}>
              <Option label={o.pt} sub={showEs ? o.es : undefined} state={wrong[o.pt] ? 'wrong' : 'idle'} onPress={() => choose(o)} />
              {wrong[o.pt] ? <Text style={styles.why}>💡 {wrong[o.pt]}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontFamily: fonts.w900, color: colors.ink },
  scene: { fontSize: 15, color: colors.inkSoft, fontFamily: fonts.w600, marginTop: 4 },
  toggle: { color: colors.blue, fontFamily: fonts.w800, marginVertical: 10 },
  avatar: { fontSize: 28, marginBottom: 4 },
  bubbleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  bubble: { maxWidth: '82%', borderRadius: radius.md, padding: 12, gap: 4 },
  npc: { backgroundColor: '#fff', borderWidth: 2, borderColor: colors.line, borderBottomLeftRadius: 4 },
  me: { backgroundColor: colors.blue, borderBottomRightRadius: 4 },
  bubbleHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bubblePt: { fontSize: 17, fontFamily: fonts.w700, color: colors.ink, flexShrink: 1 },
  bubbleEs: { fontSize: 14, color: colors.inkSoft, fontFamily: fonts.w600 },
  end: { textAlign: 'center', fontSize: 18, fontFamily: fonts.w900, color: colors.green, marginTop: 8 },
  your: { fontFamily: fonts.w900, color: colors.inkSoft, textTransform: 'uppercase', fontSize: 13, letterSpacing: 1 },
  why: { color: colors.orangeDark, fontFamily: fonts.w700, marginTop: 4, marginLeft: 4 },
});
