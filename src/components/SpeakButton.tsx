import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { speak, type SpeakSpeed } from '@/lib/speech';
import { colors, radius } from '@/theme';

type Props = { text: string; size?: 'sm' | 'lg'; speed?: SpeakSpeed; label?: string };

/** Botón de altavoz. Lee el texto con la voz de Brasil instalada en el teléfono. */
export function SpeakButton({ text, size = 'sm', speed = 'normal', label }: Props) {
  const [playing, setPlaying] = useState(false);
  const big = size === 'lg';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? `Escuchar: ${text}`}
      onPress={() => {
        setPlaying(true);
        speak(text, speed, () => setPlaying(false));
      }}
      hitSlop={8}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.btn,
            big ? styles.lg : styles.sm,
            { backgroundColor: playing ? colors.blueDark : colors.blue, transform: [{ translateY: pressed ? 2 : 0 }] },
          ]}
        >
          <Text style={{ fontSize: big ? 30 : 18 }}>{speed === 'slow' ? '🐢' : '🔊'}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { alignItems: 'center', justifyContent: 'center', borderBottomWidth: 4, borderColor: colors.blueDark },
  sm: { width: 40, height: 40, borderRadius: radius.sm },
  lg: { width: 76, height: 76, borderRadius: radius.lg },
});
