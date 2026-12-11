import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { Mascot } from '@/components/Mascot';
import { ProgressBar } from '@/components/ProgressBar';
import { TopBar } from '@/components/TopBar';
import { isUnlocked, nextLesson, units, upcoming } from '@/content';
import type { Lesson } from '@/content/types';
import { miss, tap, unlock } from '@/lib/feedback';
import { useAppState } from '@/lib/store';
import { colors, radius, unitPalette } from '@/theme';

const OFFSETS = [0, 44, 66, 44, 0, -44, -66, -44];

export default function Home() {
  const state = useAppState();
  const next = nextLesson(state.completed);

  // Cuando terminas una lección y se desbloquea la siguiente: "pop" y sonido de desbloqueo.
  const [prevNext, setPrevNext] = useState(next?.id);
  const [justUnlocked, setJustUnlocked] = useState<string | undefined>();
  if (prevNext !== next?.id) {
    setPrevNext(next?.id);
    setJustUnlocked(next?.id);
  }
  useEffect(() => {
    if (!justUnlocked) return;
    const t = setTimeout(unlock, 350);
    return () => clearTimeout(t);
  }, [justUnlocked]);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <TopBar />
      <ScrollView contentContainerStyle={styles.content}>
        {units.map((u, ui) => {
          const pal = unitPalette[ui % unitPalette.length];
          const done = u.lessons.filter((l) => state.completed[l.id]).length;
          return (
            <View key={u.id} style={{ marginBottom: 28 }}>
              <View style={[styles.unit, { backgroundColor: pal.main, borderColor: pal.dark }]}>
                <Text style={styles.unitKicker}>
                  {u.level} · UNIDAD {ui + 1}
                </Text>
                <Text style={styles.unitTitle}>
                  {u.emoji} {u.title}
                </Text>
                <Text style={styles.unitPt}>{u.titlePt}</Text>
                <Text style={styles.unitGoal}>🎯 {u.goal}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
                  <ProgressBar value={done / u.lessons.length} color="#fff" height={10} />
                  <Text style={styles.unitCount}>
                    {done}/{u.lessons.length}
                  </Text>
                </View>
              </View>

              <View style={styles.path}>
                {u.lessons.map((l, li) => (
                  <Node
                    key={l.id}
                    lesson={l}
                    offset={OFFSETS[li % OFFSETS.length]}
                    color={pal}
                    done={Boolean(state.completed[l.id])}
                    unlocked={isUnlocked(l.id, state.completed)}
                    current={next?.id === l.id}
                    fresh={justUnlocked === l.id}
                  />
                ))}
              </View>
            </View>
          );
        })}

        <Text style={styles.soon}>Próximamente</Text>
        {upcoming.map((u) => (
          <View key={u.title} style={styles.upcoming}>
            <Text style={styles.upcomingText}>
              🔒 {u.emoji} {u.title} · <Text style={{ fontStyle: 'italic' }}>{u.titlePt}</Text>
            </Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

type NodeProps = {
  lesson: Lesson;
  offset: number;
  color: (typeof unitPalette)[number];
  done: boolean;
  unlocked: boolean;
  current: boolean;
  fresh: boolean;
};

function Node({ lesson, offset, color, done, unlocked, current, fresh }: NodeProps) {
  const bounce = useSharedValue(0);
  useEffect(() => {
    if (current) bounce.value = withRepeat(withSequence(withTiming(-6, { duration: 600 }), withTiming(0, { duration: 600 })), -1);
  }, [current, bounce]);
  const labelStyle = useAnimatedStyle(() => ({ transform: [{ translateY: bounce.value }] }));

  // "Pop" del nodo recién desbloqueado.
  const pop = useSharedValue(1);
  useEffect(() => {
    if (fresh) pop.value = withSequence(withTiming(0.4, { duration: 0 }), withSpring(1.15, { damping: 5 }), withSpring(1));
  }, [fresh, pop]);
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  const bg = !unlocked ? colors.locked : done ? colors.yellow : color.main;
  const edge = !unlocked ? colors.lockedDark : done ? colors.yellowDark : color.dark;
  const icon = !unlocked ? '🔒' : lesson.mission ? '🏆' : done ? '⭐' : '📖';
  const size = lesson.mission ? 84 : 72;

  return (
    <View style={[styles.nodeWrap, { transform: [{ translateX: offset }] }]}>
      {current ? (
        <Animated.View style={[styles.startLabel, { borderColor: color.main }, labelStyle]}>
          <Text style={[styles.startText, { color: color.main }]}>EMPEZAR</Text>
        </Animated.View>
      ) : null}
      <Animated.View style={popStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${lesson.title}${unlocked ? '' : ' (bloqueada)'}`}
        onPress={() => {
          if (!unlocked) return miss();
          tap();
          router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } });
        }}
      >
        {({ pressed }) => (
          <View style={[styles.nodeEdge, { width: size, height: size + 8, borderRadius: size, backgroundColor: edge, paddingBottom: pressed ? 0 : 8, paddingTop: pressed ? 8 : 0 }]}>
            <View style={[styles.node, { width: size, height: size, borderRadius: size, backgroundColor: bg }]}>
              <Text style={{ fontSize: lesson.mission ? 36 : 30 }}>{icon}</Text>
            </View>
          </View>
        )}
      </Pressable>
      </Animated.View>
      <Text style={[styles.nodeTitle, !unlocked && { color: colors.lockedDark }]}>{lesson.title}</Text>
      {current ? (
        <Animated.View entering={FadeIn} style={[styles.mascot, offset > 0 ? { left: -110 } : { right: -110 }]}>
          <Mascot size={86} />
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 60 },
  unit: { borderRadius: radius.lg, padding: 18, borderBottomWidth: 6 },
  unitKicker: { color: 'rgba(255,255,255,0.85)', fontWeight: '900', fontSize: 13, letterSpacing: 1 },
  unitTitle: { color: '#fff', fontWeight: '900', fontSize: 24, marginTop: 4 },
  unitPt: { color: 'rgba(255,255,255,0.9)', fontWeight: '700', fontStyle: 'italic', fontSize: 16 },
  unitGoal: { color: '#fff', fontWeight: '700', fontSize: 15, marginTop: 8 },
  unitCount: { color: '#fff', fontWeight: '900' },
  path: { alignItems: 'center', paddingTop: 24, gap: 18 },
  nodeWrap: { alignItems: 'center' },
  nodeEdge: { alignItems: 'center' },
  node: { alignItems: 'center', justifyContent: 'center' },
  nodeTitle: { marginTop: 6, fontWeight: '800', color: colors.ink, fontSize: 14, maxWidth: 150, textAlign: 'center' },
  startLabel: { backgroundColor: '#fff', borderWidth: 2, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 6, marginBottom: 8 },
  startText: { fontWeight: '900', letterSpacing: 1 },
  mascot: { position: 'absolute', top: 20 },
  soon: { fontSize: 18, fontWeight: '900', color: colors.inkSoft, marginBottom: 10 },
  upcoming: { backgroundColor: '#F1EADC', borderRadius: radius.md, padding: 14, marginBottom: 8 },
  upcomingText: { fontWeight: '700', color: colors.lockedDark, fontSize: 16 },
});
