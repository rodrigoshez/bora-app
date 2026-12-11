import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import type { Step } from '@/content/types';
import { stopSpeaking } from '@/lib/speech';
import { colors, radius, fonts } from '@/theme';
import { Button } from '../Button';
import { SpeakButton } from '../SpeakButton';
import { Prompt, type ExerciseProps } from './shared';

/**
 * Pronunciación: escucha el modelo, grábate y compáralos.
 * No se califica: tú decides si sonó parecido (sin castigo).
 */
export function Speak({ step, onReady }: ExerciseProps<Extract<Step, { kind: 'speak' }>>) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const rec = useAudioRecorderState(recorder);
  const player = useAudioPlayer(null);
  const [uri, setUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onReady(() => ({ ok: true, silent: true }));
  }, [step, onReady]);

  async function start() {
    try {
      setError(null);
      stopSpeaking();
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) {
        setError('Necesito permiso del micrófono. Puedes activarlo en Ajustes → Bora!.');
        return;
      }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch {
      setError('No se pudo grabar en este dispositivo.');
    }
  }

  async function stop() {
    await recorder.stop();
    // Sin esto, en iPhone el audio sale por el auricular en vez de la bocina.
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    setUri(recorder.uri);
  }

  function playMine() {
    if (!uri) return;
    player.replace({ uri });
    player.seekTo(0);
    player.play();
  }

  return (
    <View>
      <Prompt>Dilo en voz alta 🎙️</Prompt>
      <View style={styles.card}>
        <Text style={styles.pt}>{step.pt}</Text>
        <Text style={styles.es}>{step.es}</Text>
        <View style={styles.row}>
          <SpeakButton text={step.pt} />
          <SpeakButton text={step.pt} speed="slow" label="Escuchar lento" />
          <Text style={styles.hint}>1. Escucha el modelo</Text>
        </View>
      </View>

      <View style={{ gap: 12, marginTop: 20 }}>
        {rec.isRecording ? (
          <Button title="Detener" icon="⏹️" variant="danger" onPress={stop} />
        ) : (
          <Button title={uri ? 'Grabar otra vez' : '2. Grabarme'} icon="🎙️" variant="blue" onPress={start} />
        )}
        {uri && !rec.isRecording ? <Button title="3. Escucharme" icon="🎧" variant="secondary" onPress={playMine} /> : null}
        {rec.isRecording ? <Text style={styles.live}>● Grabando… {Math.round((rec.durationMillis ?? 0) / 1000)} s</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
      <Text style={styles.footer}>Compara tu voz con el modelo. Fíjate en los sonidos nasales y en las “e”/“o” finales.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: radius.lg, borderWidth: 2, borderColor: colors.line, padding: 18, gap: 8 },
  pt: { fontSize: 24, fontFamily: fonts.w900, color: colors.ink },
  es: { fontSize: 16, fontFamily: fonts.w600, color: colors.inkSoft },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  hint: { fontSize: 15, fontFamily: fonts.w700, color: colors.inkSoft },
  live: { color: colors.orange, fontFamily: fonts.w800, textAlign: 'center', fontSize: 16 },
  error: { color: colors.orangeDark, fontFamily: fonts.w700, textAlign: 'center' },
  footer: { marginTop: 20, fontSize: 14, color: colors.inkSoft, fontFamily: fonts.w600, textAlign: 'center' },
});
