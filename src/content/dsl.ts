/**
 * Pequeño "lenguaje" para escribir lecciones de forma compacta.
 * Recuerda: en las opciones, la primera es la correcta.
 */
import type { Bridge, DialogueLine, DialogueOption, Example, Item, Lesson, Step } from './types';

export const item = (id: string, pt: string, es: string, note?: string, bridge?: Bridge): Item => ({
  id,
  pt,
  es,
  note,
  bridge,
});

export const tip = (bridge: Bridge, title: string, body: string, examples?: Example[]): Step => ({
  kind: 'tip',
  bridge,
  title,
  body,
  examples,
});

export const ex = (pt: string, es: string): Example => ({ pt, es });

/** Pregunta en español, respuestas en portugués. */
export const toPt = (q: string, options: string[], why?: string): Step => ({ kind: 'choice', q, qLang: 'es', options, why });
/** Pregunta en portugués (con audio), respuestas en español. */
export const toEs = (q: string, options: string[], why?: string): Step => ({ kind: 'choice', q, qLang: 'pt', options, audio: true, why });

export const build = (es: string, pt: string, extra?: string[]): Step => ({ kind: 'build', es, pt, extra });
export const listen = (pt: string, es: string, extra?: string[]): Step => ({ kind: 'listen', pt, es, extra });
/** Usa ___ en `pt` para marcar el hueco. */
export const fill = (pt: string, es: string, options: string[], why?: string): Step => ({ kind: 'fill', pt, es, options, why });
export const match = (...pairs: [string, string][]): Step => ({ kind: 'match', pairs: pairs.map(([pt, es]) => ({ pt, es })) });
export const speak = (pt: string, es: string): Step => ({ kind: 'speak', pt, es });
export const type = (es: string, pt: string, alts?: string[]): Step => ({ kind: 'type', es, pt, alts });

export const npc = (pt: string, es: string): DialogueLine => ({ who: 'npc', pt, es });
/** Tu turno: la primera opción es la buena; las demás llevan un "por qué no". */
export const me = (good: [string, string], ...bad: [string, string, string][]): DialogueLine => ({
  who: 'me',
  options: [
    { pt: good[0], es: good[1], ok: true },
    ...bad.map(([pt, es, why]): DialogueOption => ({ pt, es, ok: false, why })),
  ],
});
export const dialogue = (title: string, scene: string, ...lines: DialogueLine[]): Step => ({ kind: 'dialogue', title, scene, lines });

export const lesson = (id: string, title: string, items: Item[], steps: Step[], mission = false): Lesson => ({
  id,
  title,
  items,
  steps,
  mission,
});
