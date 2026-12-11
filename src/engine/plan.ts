import type { Item, Lesson, Step } from '@/content/types';
import { shuffle } from './text';

/** Un paso ya listo para mostrarse; `itemId` liga el ejercicio a una tarjeta de repaso. */
export type PlanStep = Step & { itemId?: string };

function pickDistractors(target: Item, pool: Item[], field: 'pt' | 'es', n = 2) {
  const seen = new Set([target[field].toLowerCase()]);
  const out: string[] = [];
  for (const it of shuffle(pool)) {
    const v = it[field];
    if (!seen.has(v.toLowerCase())) {
      seen.add(v.toLowerCase());
      out.push(v);
    }
    if (out.length === n) break;
  }
  return out;
}

/** Ejercicio rápido generado a partir de una palabra (para lecciones y repasos). */
export function quickCheck(target: Item, pool: Item[], variant: number): PlanStep {
  switch (variant % 3) {
    case 0:
      return { kind: 'choice', qLang: 'pt', q: target.pt, audio: true, options: [target.es, ...pickDistractors(target, pool, 'es')], itemId: target.id };
    case 1:
      return { kind: 'choice', qLang: 'es', q: target.es, options: [target.pt, ...pickDistractors(target, pool, 'pt')], itemId: target.id };
    default:
      return { kind: 'listen', pt: target.pt, es: target.es, extra: pickDistractors(target, pool, 'pt', 1).flatMap((s) => s.split(' ')).slice(0, 2), itemId: target.id };
  }
}

/**
 * Arma la secuencia de una lección:
 * 1. Presenta cada palabra nueva y, en medio, repasa la anterior (aprender → recordar).
 * 2. Un ejercicio de parejas con todo lo nuevo.
 * 3. Los ejercicios escritos a mano de la lección.
 */
export function planLesson(lesson: Lesson, unitPool: Item[]): PlanStep[] {
  const steps: PlanStep[] = [];
  const items = lesson.items;
  const pool = unitPool.length >= 3 ? unitPool : items;
  const leadingTips = lesson.steps.filter((s, i) => s.kind === 'tip' && lesson.steps.slice(0, i).every((p) => p.kind === 'tip'));
  const rest = lesson.steps.slice(leadingTips.length);

  items.forEach((it, i) => {
    steps.push({ kind: 'teach', item: it, itemId: it.id });
    if (i > 0) steps.push(quickCheck(items[i - 1], pool, i));
  });
  if (items.length > 0) steps.push(quickCheck(items[items.length - 1], pool, items.length));

  // Los tips van justo después de presentar el vocabulario, cuando ya tienes contexto.
  steps.push(...leadingTips);

  const hasMatch = rest.some((s) => s.kind === 'match');
  if (!hasMatch && items.length >= 4) {
    steps.push({ kind: 'match', pairs: shuffle(items).slice(0, 5).map(({ pt, es }) => ({ pt, es })) });
  }
  steps.push(...rest);
  return steps;
}

/** Sesión de repaso: un ejercicio por palabra pendiente, variando el tipo. */
export function planReview(itemIds: string[], getItem: (id: string) => Item | undefined, pool: Item[], max = 15): PlanStep[] {
  return itemIds
    .slice(0, max)
    .map((id) => getItem(id))
    .filter((x): x is Item => Boolean(x))
    .map((it, i) => quickCheck(it, pool, i + Math.floor(Math.random() * 3)));
}
