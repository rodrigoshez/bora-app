import { router } from 'expo-router';
import { type LayoutChangeEvent, Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useRef, useState } from 'react';
import { Mascot } from '@/components/Mascot';
import { ProgressBar } from '@/components/ProgressBar';
import { TopBar } from '@/components/TopBar';
import { isUnlocked, levelInfo, nextLesson, units, upcoming } from '@/content';
import type { Lesson } from '@/content/types';
import { miss, tap, unlock } from '@/lib/feedback';
import { useAppState } from '@/lib/store';
import { colors, radius, unitPalette, fonts } from '@/theme';

const OFFSETS = [0, 44, 66, 44, 0, -44, -66, -44];

export default function Home() {
  const state = useAppState();
  const next = nextLesson(state.completed);

  // Cuando terminas una lección y se desbloquea la siguiente: "pop" y sonido de desbloqueo.
  const [prevNext, setPrevNext] = useState(next?.id);
  const [justUnlocked, setJustUnlocked] = useState<string | undefined>();
  // Al abrir, baja solo hasta la unidad donde vas.
  const scroller = useRef<ScrollViewInstance>(null);
  const scrolled = useRef(false);
  const currentUnit = next && units.find((u) => u.lessons.some((l) => l.id === next.id))?.id;
  const onUnitLayout = (id: string) => (e: LayoutChangeEvent) => {
    if (scrolled.current || id !== currentUnit) return;
    scrolled.current = true;
    const y = e.nativeEvent.layout.y;
    if (y > 0) setTimeout(() => scroller.current?.scrollTo({ y: Math.max(0, y - 12), animated: false }), 0);
  };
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
      <ScrollView ref={scroller} contentContainerStyle={styles.content}>
        {units.map((u, ui) => {
          const pal = unitPalette[ui % unitPalette.length];
          const done = u.lessons.filter((l) => state.completed[l.id]).length;
          return (
            <View key={u.id} style={{ marginBottom: 28 }} onLayout={onUnitLayout(u.id)}>
              {ui === 0 || units[ui - 1].level !== u.level ? (
                <View style={styles.levelBanner}>
                  <Text style={styles.levelEmoji}>{levelInfo[u.level].emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.levelTitle}>
                      Nivel {u.level} · {levelInfo[u.level].name}
                    </Text>
                    <Text style={styles.levelCan}>{levelInfo[u.level].can}</Text>
                  </View>
                </View>
              ) : null}
              <View style={[styles.unit, { backgroundColor: pal.main, borderColor: pal.dark }]}>
                <View style={styles.unitBlobA} />
                <View style={styles.unitBlobB} />
                <Text style={styles.unitArt}>{u.emoji}</Text>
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

        {!next ? (
          <View style={styles.finished}>
            <Mascot size={110} mood="happy" />
            <Text style={styles.finishedTitle}>¡Terminaste todo el curso!</Text>
            <Text style={styles.finishedText}>Sigue con tus repasos diarios para no olvidar nada. Parabéns! 🇧🇷</Text>
          </View>
        ) : null}

        {upcoming.length ? <Text style={styles.soon}>Próximamente</Text> : null}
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

  // Anillo que "late" alrededor de la lección actual.
  const ring = useSharedValue(0);
  useEffect(() => {
    if (current) ring.value = withRepeat(withTiming(1, { duration: 1600 }), -1);
  }, [current, ring]);
  const ringStyle = useAnimatedStyle(() => ({ opacity: 0.55 * (1 - ring.value), transform: [{ scale: 1 + ring.value * 0.45 }] }));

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
      {current ? <Animated.View pointerEvents="none" style={[styles.ring, { width: size, height: size, borderRadius: size, borderColor: color.main }, ringStyle]} /> : null}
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
              <View style={[styles.nodeShine, { width: size * 0.5, borderRadius: size }]} />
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
  unit: { borderRadius: radius.lg, padding: 18, borderBottomWidth: 6, overflow: 'hidden' },
  unitKicker: { color: 'rgba(255,255,255,0.85)', fontFamily: fonts.w900, fontSize: 13, letterSpacing: 1 },
  unitTitle: { color: '#fff', fontFamily: fonts.w900, fontSize: 24, marginTop: 4 },
  unitPt: { color: 'rgba(255,255,255,0.9)', fontFamily: fonts.w700, fontStyle: 'italic', fontSize: 16 },
  unitGoal: { color: '#fff', fontFamily: fonts.w700, fontSize: 15, marginTop: 8 },
  unitCount: { color: '#fff', fontFamily: fonts.w900 },
  path: { alignItems: 'center', paddingTop: 24, gap: 18 },
  nodeWrap: { alignItems: 'center' },
  nodeEdge: { alignItems: 'center' },
  nodeShine: { position: 'absolute', top: 8, height: 10, backgroundColor: 'rgba(255,255,255,0.35)' },
  ring: { position: 'absolute', top: 0, left: 0, borderWidth: 4 },
  unitArt: { position: 'absolute', right: -8, bottom: -14, fontSize: 96, opacity: 0.22, transform: [{ rotate: '-12deg' }] },
  unitBlobA: { position: 'absolute', right: -30, top: -30, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.12)' },
  unitBlobB: { position: 'absolute', right: 60, top: -50, width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.08)' },
  node: { alignItems: 'center', justifyContent: 'center' },
  nodeTitle: { marginTop: 6, fontFamily: fonts.w800, color: colors.ink, fontSize: 14, maxWidth: 150, textAlign: 'center' },
  startLabel: { backgroundColor: '#fff', borderWidth: 2, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 6, marginBottom: 8 },
  startText: { fontFamily: fonts.w900, letterSpacing: 1 },
  mascot: { position: 'absolute', top: 20 },
  soon: { fontSize: 18, fontFamily: fonts.w900, color: colors.inkSoft, marginBottom: 10 },
  finished: { alignItems: 'center', gap: 8, backgroundColor: colors.yellowSoft, borderRadius: radius.lg, padding: 20, marginBottom: 20 },
  finishedTitle: { fontFamily: fonts.w900, fontSize: 22, color: colors.ink, textAlign: 'center' },
  finishedText: { fontFamily: fonts.w600, fontSize: 15, color: colors.inkSoft, textAlign: 'center' },
  levelBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14, paddingVertical: 4 },
  levelEmoji: { fontSize: 34 },
  levelTitle: { fontFamily: fonts.w900, fontSize: 20, color: colors.ink },
  levelCan: { fontFamily: fonts.w600, fontSize: 14, color: colors.inkSoft },
  upcoming: { backgroundColor: '#F1EADC', borderRadius: radius.md, padding: 14, marginBottom: 8 },
  upcomingText: { fontFamily: fonts.w700, color: colors.lockedDark, fontSize: 16 },
});
