/**
 * Repaso espaciado estilo Leitner: cada palabra vive en una "caja".
 * Si aciertas, sube de caja y tarda más en volver; si fallas, regresa a la caja 1.
 * Equivocarte no cuesta nada: solo hace que la palabra vuelva antes.
 */

export type Card = {
  box: number;
  /** Día (YYYY-MM-DD) en que toca repasarla. */
  due: string;
  seen: number;
  misses: number;
};

/** Días de espera según la caja (la caja 0 es "toca hoy"). */
export const INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120];
export const MASTERED_BOX = 5;

export function dayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(key: string, days: number) {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + days));
}

export function daysBetween(a: string, b: string) {
  const [y1, m1, d1] = a.split('-').map(Number);
  const [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

export function newCard(today: string): Card {
  return { box: 1, due: addDays(today, INTERVALS[1]), seen: 1, misses: 0 };
}

export function review(card: Card, correct: boolean, today: string): Card {
  const box = correct ? Math.min(card.box + 1, INTERVALS.length - 1) : 1;
  return {
    box,
    due: addDays(today, correct ? INTERVALS[box] : 1),
    seen: card.seen + 1,
    misses: card.misses + (correct ? 0 : 1),
  };
}

export function isDue(card: Card, today: string) {
  return card.due <= today;
}
