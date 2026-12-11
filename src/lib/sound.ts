import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { getState } from './store';

const sources = {
  tap: require('../../assets/sounds/tap.wav'),
  correct: require('../../assets/sounds/correct.wav'),
  wrong: require('../../assets/sounds/wrong.wav'),
  pop: require('../../assets/sounds/pop.wav'),
  combo: require('../../assets/sounds/combo.wav'),
  complete: require('../../assets/sounds/complete.wav'),
  unlock: require('../../assets/sounds/unlock.wav'),
  whoosh: require('../../assets/sounds/whoosh.wav'),
};

export type SoundName = keyof typeof sources;

const players: Partial<Record<SoundName, AudioPlayer>> = {};

function player(name: SoundName) {
  try {
    players[name] ??= createAudioPlayer(sources[name]);
    return players[name];
  } catch {
    return undefined;
  }
}

/** Carga todos los sonidos al abrir la app para que suenen sin retraso. */
export function preloadSounds() {
  (Object.keys(sources) as SoundName[]).forEach(player);
}

export function play(name: SoundName, volume = 1) {
  if (!getState().settings.sound) return;
  const p = player(name);
  if (!p) return;
  try {
    p.volume = volume;
    p.seekTo(0).catch(() => {});
    p.play();
  } catch {
    // Sin sonido no pasa nada: la vibración y las animaciones siguen funcionando.
  }
}
