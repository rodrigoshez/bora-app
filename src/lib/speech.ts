import * as Speech from 'expo-speech';
import { pickVoice, voiceLabel, type VoiceInfo } from '@/engine/voice';

let voiceId: string | undefined;
let chosen: VoiceInfo | undefined;
let voiceLookup: Promise<void> | undefined;

/**
 * Elige la mejor voz de portugués de Brasil instalada en el teléfono (ver `pickVoice`).
 * En iOS las voces "Mejoradas" (Enhanced/Premium) suenan mucho más naturales:
 * se descargan en Ajustes → Accesibilidad → Contenido leído → Voces → Português (Brasil).
 */
function findVoice(refresh = false) {
  if (refresh) voiceLookup = undefined;
  voiceLookup ??= Speech.getAvailableVoicesAsync()
    .then((voices) => {
      chosen = pickVoice(voices);
      voiceId = chosen?.identifier;
    })
    .catch(() => {});
  return voiceLookup;
}

/** Nombre de la voz que se está usando (vuelve a buscar por si descargaste una nueva). */
export async function currentVoiceLabel() {
  await findVoice(true);
  return voiceLabel(voiceId ? chosen : undefined);
}

export type SpeakSpeed = 'normal' | 'slow';

// Aviso de "está hablando" para que Tuca mueva el pico al ritmo del audio.
let speaking = false;
const speakingListeners = new Set<(v: boolean) => void>();
function setSpeaking(v: boolean) {
  if (speaking === v) return;
  speaking = v;
  speakingListeners.forEach((l) => l(v));
}
export function onSpeakingChange(l: (v: boolean) => void) {
  speakingListeners.add(l);
  return () => {
    speakingListeners.delete(l);
  };
}

export async function speak(text: string, speed: SpeakSpeed = 'normal', onDone?: () => void) {
  await findVoice();
  await Speech.stop();
  say(cleanForSpeech(text), speed, voiceId, onDone);
}

/**
 * Plan B: si iOS rechaza la voz elegida, el audio nunca arranca (y el error no se puede
 * atrapar desde JS). Si en 1.5 s no empezó, olvidamos esa voz y repetimos con la de
 * iOS por defecto, que siempre existe.
 */
function say(text: string, speed: SpeakSpeed, voice: string | undefined, onDone?: () => void) {
  let started = false;
  const fallback = voice
    ? setTimeout(() => {
        if (started || voiceId !== voice) return;
        voiceId = undefined;
        chosen = undefined;
        say(text, speed, undefined, onDone);
      }, 1500)
    : undefined;
  Speech.speak(text, {
    language: 'pt-BR',
    ...(voice ? { voice } : {}),
    rate: speed === 'slow' ? 0.6 : 0.95,
    onStart: () => {
      started = true;
      clearTimeout(fallback);
      setSpeaking(true);
    },
    onDone: () => {
      setSpeaking(false);
      onDone?.();
    },
    onStopped: () => {
      clearTimeout(fallback);
      setSpeaking(false);
      onDone?.();
    },
    onError: () => {
      setSpeaking(false);
      onDone?.();
    },
  });
}

export function stopSpeaking() {
  Speech.stop().catch(() => {});
}

/** Quita marcas que solo sirven en pantalla (p. ej. "obrigado/a"). */
export function cleanForSpeech(text: string) {
  return text.replace(/(\w+)o\/a\b/g, '$1o').replace(/[_*]/g, '');
}
