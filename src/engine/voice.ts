export type VoiceInfo = { identifier: string; language: string; quality: string };

/**
 * Elige qué voz pedirle a iOS, o `undefined` para usar su voz pt-BR por defecto.
 *
 * Solo pedimos una voz concreta si es "Mejorada" (Enhanced/Premium). iOS a veces lista
 * voces "compact"/"super-compact" que en realidad no están instaladas, y pedirlas hace
 * fallar `speak` ("Cannot find voice with identifier"). Con solo `language: 'pt-BR'`
 * iOS siempre encuentra una voz que funciona.
 */
export function pickVoice(voices: VoiceInfo[]): string | undefined {
  const usable = voices.filter(
    (v) =>
      v.language?.toLowerCase().replace('_', '-') === 'pt-br' &&
      v.quality === 'Enhanced' &&
      !/compact/i.test(v.identifier),
  );
  const premium = usable.find((v) => /premium/i.test(v.identifier));
  return (premium ?? usable[0])?.identifier;
}
