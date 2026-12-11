/**
 * Modelo del contenido de Bora!
 *
 * Convenciones para escribir contenido:
 * - En los arreglos de opciones, la PRIMERA opción es la correcta (se barajan al mostrarlas).
 * - `{o|a}` dentro de un texto en portugués se resuelve con la forma que elegiste en tu perfil
 *   (obrigad{o|a} → obrigado / obrigada). `{name}` se reemplaza por tu nombre.
 */

/** Qué tan "cerca" está algo del español. */
export type Bridge =
  | 'facil' // 🟢 casi igual que en español
  | 'trampa' // 🔴 falso amigo o diferencia engañosa
  | 'sonido' // 🎧 sonido que no existe en español
  | 'cultura' // 🇧🇷 cómo se usa de verdad en Brasil
  | 'gramatica'; // 🧩 una regla que conviene entender

export type Item = {
  id: string;
  pt: string;
  es: string;
  /** Nota corta que aparece al presentar la palabra. */
  note?: string;
  bridge?: Bridge;
  /** Pronunciación escrita "a la mexicana" (p. ej. "o-bri-GA-du"). Ver content/pronunciation.ts. */
  say?: string;
};

export type Example = { pt: string; es: string };

export type DialogueOption = { pt: string; es: string; ok: boolean; why?: string };

export type DialogueLine =
  | { who: 'npc'; pt: string; es: string }
  | { who: 'me'; options: DialogueOption[] };

export type Step =
  | { kind: 'teach'; item: Item }
  | { kind: 'tip'; bridge: Bridge; title: string; body: string; examples?: Example[] }
  | { kind: 'choice'; q: string; qLang: 'pt' | 'es'; options: string[]; audio?: boolean; why?: string }
  | { kind: 'build'; es: string; pt: string; extra?: string[] }
  | { kind: 'listen'; pt: string; es: string; extra?: string[] }
  | { kind: 'fill'; pt: string; es: string; options: string[]; why?: string }
  | { kind: 'match'; pairs: Example[] }
  | { kind: 'speak'; pt: string; es: string }
  | { kind: 'type'; es: string; pt: string; alts?: string[] }
  | { kind: 'dialogue'; title: string; scene: string; lines: DialogueLine[] };

export type Lesson = {
  id: string;
  title: string;
  /** Palabras/frases nuevas: se enseñan al inicio y pasan a tu mazo de repaso. */
  items: Item[];
  steps: Step[];
  /** Las misiones cierran la unidad con una conversación completa. */
  mission?: boolean;
};

export type Unit = {
  id: string;
  level: 'A1' | 'A2' | 'B1' | 'B2';
  emoji: string;
  title: string;
  titlePt: string;
  /** Meta comunicativa: lo que vas a poder HACER al terminar. */
  goal: string;
  lessons: Lesson[];
};
