import * as Speech from 'expo-speech';

let voiceId: string | undefined;
let voiceLookup: Promise<void> | undefined;

/**
 * Elige la mejor voz de portugués de Brasil instalada en el teléfono.
 * En iOS las voces "Mejoradas" (Enhanced/Premium) suenan mucho más naturales:
 * se descargan en Ajustes → Accesibilidad → Contenido leído → Voces → Português (Brasil).
 */
function findVoice() {
  voiceLookup ??= Speech.getAvailableVoicesAsync()
    .then((voices) => {
      const br = voices.filter((v) => v.language?.toLowerCase().replace('_', '-') === 'pt-br');
      const best = br.find((v) => v.quality === Speech.VoiceQuality.Enhanced) ?? br[0];
      voiceId = best?.identifier;
    })
    .catch(() => {});
  return voiceLookup;
}

export type SpeakSpeed = 'normal' | 'slow';

export async function speak(text: string, speed: SpeakSpeed = 'normal', onDone?: () => void) {
  await findVoice();
  await Speech.stop();
  Speech.speak(cleanForSpeech(text), {
    language: 'pt-BR',
    voice: voiceId,
    rate: speed === 'slow' ? 0.6 : 0.95,
    onDone,
    onStopped: onDone,
    onError: onDone,
  });
}

export function stopSpeaking() {
  Speech.stop().catch(() => {});
}

/** Quita marcas que solo sirven en pantalla (p. ej. "obrigado/a"). */
export function cleanForSpeech(text: string) {
  return text.replace(/(\w+)o\/a\b/g, '$1o').replace(/[_*]/g, '');
}
