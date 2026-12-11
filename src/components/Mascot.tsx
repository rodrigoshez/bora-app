import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import { onSpeakingChange } from '@/lib/speech';
import { fonts } from '@/theme';

export type Mood = 'happy' | 'cheer' | 'think' | 'oops' | 'surprised' | 'sleep';

type Props = {
  size?: number;
  mood?: Mood;
  animate?: boolean;
  /** Mueve el pico mientras suena el audio en portugués. */
  talk?: boolean;
};

/*
 * Tuca 2.0 — tucán caricatura dibujado en capas SVG.
 * Cada capa (cuerpo, ala, pico de abajo, párpado) es su propio <Svg> con el mismo viewBox,
 * así se puede animar con transformaciones normales de React Native.
 */
const VB = '0 0 200 200';
const C = {
  body: '#26304A',
  bodyLight: '#3A4668',
  wing: '#1A2236',
  ring: '#5CC8F2',
  ringDark: '#2FA8DA',
  bellyTop: '#FFFBEA',
  bellyBottom: '#FFE38A',
  blush: '#FF8FA8',
  feet: '#FF9F43',
  ink: '#141A2B',
};

export function Mascot({ size = 120, mood = 'happy', animate = true, talk = false }: Props) {
  const y = useSharedValue(0);
  const rot = useSharedValue(0);
  const breath = useSharedValue(0);
  const wing = useSharedValue(0);
  const beak = useSharedValue(0);
  const lid = useSharedValue(0);
  const zzz = useSharedValue(0);

  // Movimiento general según el ánimo.
  useEffect(() => {
    [y, rot, wing, beak, zzz].forEach((v) => cancelAnimation(v));
    y.value = 0;
    rot.value = 0;
    wing.value = 0;
    beak.value = mood === 'surprised' ? 0.6 : 0;
    if (!animate) {
      if (mood === 'cheer') beak.value = 1;
      return;
    }
    breath.value = withRepeat(withTiming(1, { duration: mood === 'sleep' ? 2200 : 1400, easing: Easing.inOut(Easing.sin) }), -1, true);

    switch (mood) {
      case 'cheer':
        y.value = withRepeat(
          withSequence(withTiming(-16, { duration: 240, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 240, easing: Easing.in(Easing.quad) })),
          -1,
        );
        rot.value = withRepeat(withSequence(withTiming(-7, { duration: 240 }), withTiming(7, { duration: 240 })), -1, true);
        wing.value = withRepeat(withSequence(withTiming(1, { duration: 120 }), withTiming(0, { duration: 120 })), -1);
        beak.value = withSpring(1);
        break;
      case 'oops':
        rot.value = withSequence(withTiming(-8, { duration: 90 }), withTiming(6, { duration: 90 }), withTiming(-4, { duration: 90 }), withSpring(-5));
        y.value = withSpring(4);
        break;
      case 'think':
        rot.value = withSpring(-8, { damping: 12 });
        break;
      case 'surprised':
        y.value = withSequence(withTiming(-12, { duration: 140 }), withSpring(0));
        wing.value = withSequence(withTiming(1, { duration: 120 }), withSpring(0.3));
        break;
      case 'sleep':
        rot.value = withSpring(-6);
        zzz.value = withRepeat(withTiming(1, { duration: 2400, easing: Easing.linear }), -1);
        break;
      default:
        // De vez en cuando saluda con el ala.
        wing.value = withRepeat(
          withSequence(withDelay(3200, withTiming(0.8, { duration: 160 })), withTiming(0, { duration: 160 }), withTiming(0.8, { duration: 160 }), withTiming(0, { duration: 200 })),
          -1,
        );
    }
  }, [mood, animate, y, rot, breath, wing, beak, zzz]);

  // Parpadeo natural cada pocos segundos.
  useEffect(() => {
    if (!animate || mood === 'cheer' || mood === 'sleep') return;
    let t: ReturnType<typeof setTimeout>;
    const loop = () => {
      t = setTimeout(
        () => {
          lid.value = withSequence(withTiming(1, { duration: 70 }), withTiming(0, { duration: 110 }));
          loop();
        },
        2200 + Math.random() * 2600,
      );
    };
    loop();
    return () => clearTimeout(t);
  }, [animate, mood, lid]);

  // Pico que se mueve mientras habla.
  useEffect(() => {
    if (!talk || !animate) return;
    return onSpeakingChange((on) => {
      cancelAnimation(beak);
      beak.value = on
        ? withRepeat(withSequence(withTiming(0.8, { duration: 110 }), withTiming(0.1, { duration: 120 })), -1)
        : withTiming(mood === 'cheer' ? 1 : 0, { duration: 120 });
    });
  }, [talk, animate, beak, mood]);

  const whole = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { rotate: `${rot.value}deg` }, { scaleY: 1 + breath.value * 0.025 }, { scaleX: 1 - breath.value * 0.012 }],
  }));
  const wingStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${-wing.value * 38}deg` }] }));
  const beakStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${beak.value * 12}deg` }] }));
  const lidStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: lid.value }] }));
  const zStyle = useAnimatedStyle(() => ({ opacity: zzz.value < 0.85 ? 1 : (1 - zzz.value) / 0.15, transform: [{ translateY: -zzz.value * 40 }, { translateX: zzz.value * 14 }, { scale: 0.6 + zzz.value * 0.6 }] }));

  const box = { width: size, height: size };
  const layer = [StyleSheet.absoluteFill, box];

  return (
    <View style={box}>
      {/* sombra: no se mueve con el salto */}
      <Svg style={layer} viewBox={VB}>
        <Ellipse cx="94" cy="191" rx="46" ry="6" fill="#000" opacity={0.1} />
      </Svg>

      <Animated.View style={[box, { transformOrigin: '50% 95%' }, whole]}>
        {/* cola, patas, cuerpo, panza y cara */}
        <Svg style={layer} viewBox={VB}>
          <Defs>
            <RadialGradient id="body" cx="40%" cy="30%" r="75%">
              <Stop offset="0" stopColor={C.bodyLight} />
              <Stop offset="1" stopColor={C.body} />
            </RadialGradient>
            <LinearGradient id="belly" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={C.bellyTop} />
              <Stop offset="1" stopColor={C.bellyBottom} />
            </LinearGradient>
            <RadialGradient id="ring" cx="45%" cy="40%" r="60%">
              <Stop offset="0" stopColor="#8EE0FF" />
              <Stop offset="1" stopColor={C.ring} />
            </RadialGradient>
          </Defs>

          <Path d="M44 150 C 28 160, 18 176, 22 186 C 34 184, 48 174, 56 164 Z" fill={C.wing} />
          <Ellipse cx="74" cy="185" rx="14" ry="7" fill={C.feet} />
          <Ellipse cx="108" cy="185" rx="14" ry="7" fill={C.feet} />

          <Path d="M92 56 C 132 56, 154 92, 154 128 C 154 164, 128 186, 92 186 C 56 186, 30 164, 30 126 C 30 88, 54 56, 92 56 Z" fill="url(#body)" />
          {/* mechón de plumas */}
          <Path d="M86 60 C 80 44, 88 34, 98 30 C 94 40, 96 50, 100 58 Z" fill={C.body} />
          <Path d="M96 58 C 98 44, 110 38, 120 40 C 112 46, 108 54, 106 62 Z" fill={C.bodyLight} />

          <Path d="M84 108 C 112 108, 122 132, 120 154 C 118 174, 102 182, 86 182 C 66 182, 52 168, 52 148 C 52 124, 62 108, 84 108 Z" fill="url(#belly)" />
          <Ellipse cx="88" cy="176" rx="20" ry="6" fill="#FF6B4A" opacity={0.85} />

          {/* ojo */}
          <Circle cx="84" cy="94" r="26" fill="url(#ring)" />
          <Eye mood={mood} />
          {/* cejas */}
          {mood === 'oops' ? <Path d="M64 70 Q 84 66 100 54" stroke={C.ink} strokeWidth="5" fill="none" strokeLinecap="round" /> : null}
          {mood === 'think' ? <Path d="M66 60 Q 86 40 106 56" stroke={C.ink} strokeWidth="5" fill="none" strokeLinecap="round" /> : null}
          {mood === 'surprised' ? <Path d="M66 58 Q 84 46 102 56" stroke={C.ink} strokeWidth="4.5" fill="none" strokeLinecap="round" /> : null}
          {/* gotita de nervios */}
          {mood === 'oops' ? <Path d="M44 62 C 36 74, 38 84, 46 84 C 54 84, 56 74, 44 62 Z" fill="#7DD3FC" stroke="#fff" strokeWidth="2" /> : null}
          {/* brillitos de alegría */}
          {mood === 'cheer' ? (
            <G fill="#FFC531">
              <Path d="M40 54 L44 64 L54 68 L44 72 L40 82 L36 72 L26 68 L36 64 Z" />
              <Path d="M134 40 L136 46 L142 48 L136 50 L134 56 L132 50 L126 48 L132 46 Z" />
            </G>
          ) : null}

          {/* cachetes */}
          <Ellipse cx="62" cy="124" rx="10" ry="6" fill={C.blush} opacity={0.65} />
        </Svg>

        {/* párpado (parpadeo) */}
        <Animated.View style={[StyleSheet.absoluteFill, box, { transformOrigin: '42% 47%' }, lidStyle]} pointerEvents="none">
          <Svg style={layer} viewBox={VB}>
            <Circle cx="84" cy="94" r="20" fill={C.ringDark} />
            <Path d="M66 96 Q 84 104 102 96" stroke={C.ink} strokeWidth="4" fill="none" strokeLinecap="round" />
          </Svg>
        </Animated.View>

        {/* pico de abajo (se abre) */}
        <Animated.View style={[StyleSheet.absoluteFill, box, { transformOrigin: '56% 54%' }, beakStyle]} pointerEvents="none">
          <Svg style={layer} viewBox={VB}>
            <Path d="M110 104 C 138 106, 168 106, 184 102 C 172 118, 138 124, 112 116 Z" fill="#F08A1C" />
            <Path d="M150 112 C 160 112, 170 110, 178 107" stroke="#C2410C" strokeWidth="2" fill="none" opacity={0.35} strokeLinecap="round" />
          </Svg>
        </Animated.View>

        {/* pico de arriba */}
        <Svg style={layer} viewBox={VB}>
          <Defs>
            <LinearGradient id="beak" x1="0" y1="0" x2="1" y2="0.4">
              <Stop offset="0" stopColor="#FFE45C" />
              <Stop offset="0.55" stopColor="#FFA726" />
              <Stop offset="1" stopColor="#FF5A3C" />
            </LinearGradient>
          </Defs>
          <Path d="M106 80 C 132 60, 176 62, 194 94 C 196 100, 192 104, 186 104 C 160 106, 132 106, 110 106 C 102 98, 100 88, 106 80 Z" fill="url(#beak)" />
          <Path d="M186 88 C 192 92, 196 98, 194 102 C 190 104, 186 104, 182 104 C 186 98, 186 92, 186 88 Z" fill={C.ink} opacity={0.85} />
          <Path d="M118 76 C 140 66, 166 68, 180 80" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity={0.45} />
          <Circle cx="118" cy="90" r="2.5" fill="#C2410C" opacity={0.5} />
        </Svg>

        {/* ala */}
        <Animated.View style={[StyleSheet.absoluteFill, box, { transformOrigin: '64% 62%' }, wingStyle]} pointerEvents="none">
          <Svg style={layer} viewBox={VB}>
            <Path d="M126 124 C 154 120, 166 152, 150 178 C 138 172, 124 152, 126 124 Z" fill={C.wing} />
            <Path d="M134 136 C 146 140, 150 152, 148 164" stroke={C.bodyLight} strokeWidth="3" fill="none" strokeLinecap="round" opacity={0.7} />
          </Svg>
        </Animated.View>
      </Animated.View>

      {mood === 'sleep' ? (
        <Animated.Text style={[styles.z, { fontSize: size * 0.16, left: size * 0.62, top: size * 0.08 }, zStyle]}>z</Animated.Text>
      ) : null}
    </View>
  );
}

function Eye({ mood }: { mood: Mood }) {
  if (mood === 'cheer') {
    return (
      <G>
        <Path d="M70 102 Q 84 84 98 102" stroke={C.ink} strokeWidth="6.5" fill="none" strokeLinecap="round" />
        <Path d="M72 110 Q 84 116 96 110" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity={0.7} />
      </G>
    );
  }
  if (mood === 'sleep') {
    return <Path d="M68 94 Q 84 106 100 94" stroke={C.ink} strokeWidth="6" fill="none" strokeLinecap="round" />;
  }
  const big = mood === 'surprised';
  const dx = mood === 'think' ? -3 : mood === 'oops' ? -1 : 2;
  const dy = mood === 'think' ? -6 : mood === 'oops' ? 4 : 0;
  const r = big ? 8 : 11;
  return (
    <G>
      <Circle cx="84" cy="94" r={big ? 20 : 18} fill="#fff" />
      <Circle cx={86 + dx} cy={95 + dy} r={r} fill={C.ink} />
      <Circle cx={90 + dx} cy={89 + dy} r={4.5} fill="#fff" />
      <Circle cx={82 + dx} cy={100 + dy} r={2} fill="#fff" opacity={0.9} />
    </G>
  );
}

const styles = StyleSheet.create({
  z: { position: 'absolute', fontFamily: fonts.w900, color: '#7C8DB5' },
});
