import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors } from '@/theme';

type Props = { value: number; color?: string; height?: number };

export function ProgressBar({ value, color = colors.green, height = 16 }: Props) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.value = withSpring(Math.max(0, Math.min(1, value)), { damping: 18, stiffness: 140 });
  }, [value, v]);
  const fill = useAnimatedStyle(() => ({ width: `${v.value * 100}%` }));
  return (
    <View style={[styles.track, { height, borderRadius: height / 2 }]}>
      <Animated.View style={[styles.fill, { backgroundColor: color, borderRadius: height / 2 }, fill]}>
        <View style={[styles.shine, { borderRadius: height / 2 }]} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { backgroundColor: '#EFE7D6', overflow: 'hidden', flex: 1 },
  fill: { height: '100%' },
  shine: { position: 'absolute', top: 3, left: 8, right: 8, height: 4, backgroundColor: 'rgba(255,255,255,0.35)' },
});
