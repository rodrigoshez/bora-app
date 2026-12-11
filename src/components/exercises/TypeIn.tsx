import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Step } from '@/content/types';
import { check } from '@/engine/text';
import { colors, radius, fonts } from '@/theme';
import { Prompt, type ExerciseProps } from './shared';

const ACCENTS = ['ã', 'õ', 'ç', 'á', 'é', 'ê', 'ó', 'ô', 'í', 'ú', 'à'];

/** Escribe la frase en portugués. Si solo fallan los acentos, cuenta como buena. */
export function TypeIn({ step, onReady, locked }: ExerciseProps<Extract<Step, { kind: 'type' }>>) {
  const [text, setText] = useState('');

  useEffect(() => {
    onReady(
      text.trim()
        ? () => {
            const v = check(text, [step.pt, ...(step.alts ?? [])]);
            return {
              ok: v !== 'wrong',
              answer: step.pt,
              note: v === 'accent' ? 'Casi perfecto: revisa los acentos 😉' : undefined,
            };
          }
        : null,
    );
  }, [text, step, onReady]);

  return (
    <View>
      <Prompt>Escribe en portugués</Prompt>
      <Text style={styles.es}>{step.es}</Text>
      <TextInput
        value={text}
        onChangeText={setText}
        editable={!locked}
        placeholder="Escribe aquí…"
        placeholderTextColor="#B8AE9C"
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        multiline
        style={styles.input}
      />
      <View style={styles.accents}>
        {ACCENTS.map((a) => (
          <Pressable key={a} disabled={locked} onPress={() => setText((t) => t + a)} style={styles.key}>
            <Text style={styles.keyText}>{a}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  es: { fontSize: 22, fontFamily: fonts.w700, color: colors.ink, marginBottom: 16 },
  input: {
    minHeight: 110,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 14,
    fontSize: 20,
    fontFamily: fonts.w700,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  accents: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  key: { backgroundColor: '#fff', borderWidth: 2, borderColor: colors.line, borderRadius: 8, paddingHorizontal: 11, paddingVertical: 6 },
  keyText: { fontSize: 18, fontFamily: fonts.w700, color: colors.ink },
});
