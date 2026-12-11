import { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { colors } from '@/theme';

const palette = [colors.green, colors.yellow, colors.blue, colors.orange, colors.purple];

function Piece({ i }: { i: number }) {
  const { width, height } = Dimensions.get('window');
  const [p] = useState(() => ({
      x: Math.random() * width,
      drift: (Math.random() - 0.5) * 160,
      delay: Math.random() * 400,
      dur: 1600 + Math.random() * 1200,
      size: 8 + Math.random() * 8,
      spin: (Math.random() - 0.5) * 900,
      color: palette[i % palette.length],
      round: Math.random() > 0.6,
  }));
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(p.delay, withTiming(1, { duration: p.dur, easing: Easing.out(Easing.quad) }));
  }, [t, p]);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - t.value * 0.6,
    transform: [
      { translateX: p.x + p.drift * t.value },
      { translateY: -40 + (height + 80) * t.value },
      { rotate: `${p.spin * t.value}deg` },
    ],
  }));
  return (
    <Animated.View
      style={[
        styles.piece,
        { width: p.size, height: p.round ? p.size : p.size * 0.5, backgroundColor: p.color, borderRadius: p.round ? p.size : 2 },
        style,
      ]}
    />
  );
}

export function Confetti({ count = 60 }: { count?: number }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: count }, (_, i) => (
        <Piece key={i} i={i} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ piece: { position: 'absolute', top: 0, left: 0 } });
