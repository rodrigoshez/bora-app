export type VoiceInfo = { identifier: string; name?: string; language: string; quality: string };

/**
 * Calidad real de una voz de iOS.
 * Ojo: expo-speech solo distingue "Enhanced" y "Default"; las voces Premium llegan como
 * "Default", así que también miramos el identificador (…voice.premium.pt-BR.Luciana).
 */
export function voiceRank(v: VoiceInfo): number {
  const id = v.identifier.toLowerCase();
  if (id.includes('compact')) return 0;
  if (id.includes('premium')) return 3;
  if (id.includes('enhanced') || v.quality === 'Enhanced') return 2;
  return 1;
}

const isBrazilian = (v: VoiceInfo) => v.language?.toLowerCase().replace('_', '-') === 'pt-br';

/**
 * Elige qué voz pedirle a iOS, o `undefined` para usar su voz pt-BR por defecto.
 *
 * Solo pedimos una voz concreta si es Premium o Mejorada. iOS a veces lista voces
 * "compact"/"super-compact" que no están instaladas, y pedirlas hace fallar `speak`.
 */
export function pickVoice(voices: VoiceInfo[]): VoiceInfo | undefined {
  return voices
    .filter((v) => isBrazilian(v) && voiceRank(v) >= 2)
    .sort((a, b) => voiceRank(b) - voiceRank(a))[0];
}

export function voiceLabel(v: VoiceInfo | undefined) {
  if (!v) return 'Voz básica de iOS';
  const kind = voiceRank(v) === 3 ? 'Premium' : 'Mejorada';
  return `${v.name ?? 'Voz pt-BR'} (${kind})`;
}
