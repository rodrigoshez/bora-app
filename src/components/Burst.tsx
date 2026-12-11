import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { colors, fonts } from '@/theme';

const COLORS = [colors.yellow, colors.green, colors.blue, colors.orange, colors.purple];

function Ray({ angle, color, distance, delay }: { angle: number; color: string; distance: number; delay: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(delay, withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) }));
  }, [t, delay]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value < 0.7 ? 1 : 1 - (t.value - 0.7) / 0.3,
    transform: [
      { translateX: Math.cos(angle) * distance * t.value },
      { translateY: Math.sin(angle) * distance * t.value },
      { scale: 0.4 + t.value * 0.8 },
      { rotate: `${t.value * 180}deg` },
    ],
  }));
  return <Animated.Text style={[styles.star, { color }, style]}>✦</Animated.Text>;
}

/** Estallido de destellos alrededor de un punto (para celebrar un acierto). */
export function Burst({ count = 10, distance = 46 }: { count?: number; distance?: number }) {
  return (
    <View pointerEvents="none" style={styles.wrap}>
      {Array.from({ length: count }, (_, i) => (
        <Ray key={i} angle={(i / count) * Math.PI * 2} color={COLORS[i % COLORS.length]} distance={distance + (i % 2) * 14} delay={(i % 3) * 30} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  star: { position: 'absolute', fontSize: 16, fontFamily: fonts.w900 },
});
