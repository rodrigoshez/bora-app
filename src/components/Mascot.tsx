import { useEffect } from 'react';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Stop } from 'react-native-svg';

export type Mood = 'happy' | 'cheer' | 'think' | 'oops';

type Props = { size?: number; mood?: Mood; animate?: boolean };

/** Tuca, el tucán de Bora! Dibujado en SVG para que se vea nítido y pese poco. */
export function Mascot({ size = 120, mood = 'happy', animate = true }: Props) {
  const y = useSharedValue(0);
  const rot = useSharedValue(0);

  useEffect(() => {
    if (!animate) return;
    if (mood === 'cheer') {
      y.value = withRepeat(
        withSequence(withTiming(-14, { duration: 260, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 260, easing: Easing.in(Easing.quad) })),
        -1,
      );
      rot.value = withRepeat(withSequence(withTiming(-6, { duration: 260 }), withTiming(6, { duration: 260 })), -1, true);
    } else {
      y.value = withRepeat(withSequence(withTiming(-4, { duration: 1100 }), withTiming(0, { duration: 1100 })), -1);
      rot.value = withTiming(mood === 'think' ? -4 : 0);
    }
  }, [mood, animate, y, rot]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { rotate: `${rot.value}deg` }],
  }));

  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 120 120">
        <Defs>
          <LinearGradient id="beak" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFD53D" />
            <Stop offset="0.6" stopColor="#FF9F1C" />
            <Stop offset="1" stopColor="#F2542D" />
          </LinearGradient>
        </Defs>

        {/* patitas */}
        <Ellipse cx="40" cy="108" rx="8" ry="4" fill="#5B8DEF" />
        <Ellipse cx="58" cy="108" rx="8" ry="4" fill="#5B8DEF" />

        {/* cuerpo */}
        <Ellipse cx="48" cy="72" rx="34" ry="37" fill="#1F2A37" />
        {/* ala */}
        <Path d="M64 66 C 84 70, 86 92, 70 102 C 66 92, 62 80, 64 66 Z" fill="#111827" />
        {/* pecho */}
        <Ellipse cx="44" cy="66" rx="20" ry="17" fill="#FFF4CC" />
        <Ellipse cx="44" cy="80" rx="12" ry="5" fill="#F2542D" opacity={0.85} />

        {/* ojo */}
        <Circle cx="40" cy="44" r="12" fill="#7DD3FC" />
        <Eye mood={mood} />

        {/* pico */}
        <G>
          <Path d="M50 36 C 72 26, 104 34, 114 52 C 100 58, 74 60, 52 56 C 48 50, 48 42, 50 36 Z" fill="url(#beak)" />
          {mood === 'cheer' ? (
            <Path d="M52 56 C 72 62, 96 62, 108 58 C 96 70, 70 70, 52 62 Z" fill="#FFB020" />
          ) : null}
          <Path d="M52 47 C 72 47, 96 50, 113 53" stroke="#C2410C" strokeWidth="1.5" fill="none" opacity={0.5} />
          <Path d="M106 46 C 111 48, 114 51, 114 52 C 110 55, 107 56, 104 56 Z" fill="#1F2A37" />
        </G>

        {/* cejas según el ánimo */}
        {mood === 'think' ? <Path d="M30 30 Q 40 24 50 30" stroke="#111827" strokeWidth="3" fill="none" strokeLinecap="round" /> : null}
        {mood === 'oops' ? <Path d="M31 28 Q 40 32 49 30" stroke="#111827" strokeWidth="3" fill="none" strokeLinecap="round" /> : null}
      </Svg>
    </Animated.View>
  );
}

function Eye({ mood }: { mood: Mood }) {
  if (mood === 'cheer') {
    return <Path d="M33 46 Q 40 37 47 46" stroke="#111827" strokeWidth="3.5" fill="none" strokeLinecap="round" />;
  }
  const dx = mood === 'think' ? -2 : 1;
  const dy = mood === 'think' ? -3 : 0;
  return (
    <G>
      <Circle cx="40" cy="44" r="7.5" fill="#fff" />
      <Circle cx={41 + dx} cy={44 + dy} r="4" fill="#111827" />
      <Circle cx={42.5 + dx} cy={42.5 + dy} r="1.4" fill="#fff" />
    </G>
  );
}
