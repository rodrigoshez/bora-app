import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bubble } from '@/components/Bubble';
import { Button } from '@/components/Button';
import { Option } from '@/components/exercises/shared';
import { Mascot } from '@/components/Mascot';
import { ProgressBar } from '@/components/ProgressBar';
import type { Gender } from '@/engine/text';
import { speak } from '@/lib/speech';
import { update } from '@/lib/store';
import { colors, fonts } from '@/theme';

const goals = [
  { min: 15, label: 'Tranquilo', sub: '15 min al día' },
  { min: 30, label: 'Constante', sub: '30 min al día' },
  { min: 45, label: 'Intenso', sub: '45 min al día' },
  { min: 60, label: '¡Modo B2!', sub: '60 min al día' },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [goal, setGoal] = useState(30);

  function finish() {
    update((s) => ({ ...s, profile: { name: name.trim(), gender: gender ?? 'm', goal, onboarded: true } }));
    router.replace('/');
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {step > 0 ? (
          <View style={styles.progress}>
            <ProgressBar value={step / 3} />
          </View>
        ) : null}

        <Animated.View key={step} entering={FadeInRight.duration(250)} style={styles.body}>
          {step === 0 ? (
            <View style={styles.center}>
              <Mascot size={200} mood="happy" talk />
              <Text style={styles.brand}>Bora!</Text>
              <Text style={styles.lead}>Portugués de Brasil, pensado para quien ya habla español.</Text>
            </View>
          ) : null}

          {step === 1 ? (
            <View style={{ gap: 24 }}>
              <Bubble talk>
                <Text style={styles.say}>Oi! Eu sou o Tuca. 🦜{'\n'}¿Cómo te llamas?</Text>
              </Bubble>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Tu nombre"
                placeholderTextColor="#B8AE9C"
                autoFocus
                style={styles.input}
                returnKeyType="next"
                onSubmitEditing={() => name.trim() && setStep(2)}
              />
            </View>
          ) : null}

          {step === 2 ? (
            <View style={{ gap: 16 }}>
              <Bubble mood="think">
                <Text style={styles.say}>Muito prazer, {name.trim()}! En portugués algunas palabras cambian según quién habla. ¿Cómo agradeces tú?</Text>
              </Bubble>
              <Option
                label="Obrigado!"
                sub="Forma masculina"
                state={gender === 'm' ? 'selected' : 'idle'}
                onPress={() => {
                  setGender('m');
                  speak('Obrigado!');
                }}
              />
              <Option
                label="Obrigada!"
                sub="Forma femenina"
                state={gender === 'f' ? 'selected' : 'idle'}
                onPress={() => {
                  setGender('f');
                  speak('Obrigada!');
                }}
              />
              <Text style={styles.hint}>Así personalizo frases como “sou mexicano/a” o “estou cansado/a”. Lo puedes cambiar en tu perfil.</Text>
            </View>
          ) : null}

          {step === 3 ? (
            <View style={{ gap: 12 }}>
              <Bubble>
                <Text style={styles.say}>¿Cuánto tiempo al día quieres estudiar? Para B1 en un año, te recomiendo 30 min o más.</Text>
              </Bubble>
              {goals.map((g) => (
                <Option key={g.min} label={g.label} sub={g.sub} state={goal === g.min ? 'selected' : 'idle'} onPress={() => setGoal(g.min)} />
              ))}
            </View>
          ) : null}
        </Animated.View>

        <View style={styles.footer}>
          {step === 0 ? (
            <Button
              title="¡Bora!"
              onPress={() => {
                setStep(1);
                speak('Oi! Eu sou o Tuca!');
              }}
            />
          ) : null}
          {step === 1 ? <Button title="Continuar" disabled={!name.trim()} onPress={() => setStep(2)} /> : null}
          {step === 2 ? <Button title="Continuar" disabled={!gender} onPress={() => setStep(3)} /> : null}
          {step === 3 ? <Button title="Empezar a aprender" onPress={finish} /> : null}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  progress: { paddingHorizontal: 20, paddingTop: 12, flexDirection: 'row' },
  body: { flex: 1, padding: 20, justifyContent: 'center' },
  center: { alignItems: 'center', gap: 12 },
  brand: { fontSize: 52, fontFamily: fonts.w900, color: colors.green, letterSpacing: -1 },
  lead: { fontSize: 19, fontFamily: fonts.w700, color: colors.inkSoft, textAlign: 'center', maxWidth: 300 },
  say: { fontSize: 17, fontFamily: fonts.w700, color: colors.ink, lineHeight: 24 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 16,
    fontSize: 22,
    fontFamily: fonts.w700,
    color: colors.ink,
  },
  hint: { fontSize: 14, fontFamily: fonts.w600, color: colors.inkSoft },
  footer: { padding: 20 },
});
