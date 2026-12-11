import { addDays, type Card, dayKey, isDue, MASTERED_BOX, newCard, review } from './srs.ts';
import type { Gender } from './text.ts';

export type Profile = {
  name: string;
  gender: Gender;
  /** Meta diaria en minutos. */
  goal: number;
  onboarded: boolean;
};

export type State = {
  version: 1;
  profile: Profile;
  /** lessonId → cuándo la terminaste y cuántos errores tuviste la mejor vez. */
  completed: Record<string, { at: string; mistakes: number }>;
  cards: Record<string, Card>;
  xp: number;
  /** Minutos estudiados por día (YYYY-MM-DD). */
  minutes: Record<string, number>;
  xpByDay: Record<string, number>;
  streak: { count: number; best: number; last: string | null };
  settings: { slowFirst: boolean; sound: boolean };
};

export const initialState = (): State => ({
  version: 1,
  profile: { name: '', gender: 'm', goal: 30, onboarded: false },
  completed: {},
  cards: {},
  xp: 0,
  minutes: {},
  xpByDay: {},
  streak: { count: 0, best: 0, last: null },
  settings: { slowFirst: false, sound: true },
});

/** Racha visible hoy: si ayer no estudiaste, ya se reinició. */
export function currentStreak(s: State, today = dayKey()) {
  const { last, count } = s.streak;
  if (!last) return 0;
  return last === today || last === addDays(today, -1) ? count : 0;
}

function touchStreak(s: State, today: string): State['streak'] {
  const { last, count, best } = s.streak;
  if (last === today) return s.streak;
  const next = last === addDays(today, -1) ? count + 1 : 1;
  return { count: next, best: Math.max(best, next), last: today };
}

function addActivity(s: State, today: string, xp: number, minutes: number): State {
  return {
    ...s,
    xp: s.xp + xp,
    xpByDay: { ...s.xpByDay, [today]: (s.xpByDay[today] ?? 0) + xp },
    minutes: { ...s.minutes, [today]: Math.round(((s.minutes[today] ?? 0) + minutes) * 10) / 10 },
    streak: touchStreak(s, today),
  };
}

export function lessonXp(mistakes: number, mission: boolean) {
  const base = mission ? 25 : 15;
  return base + (mistakes === 0 ? 5 : 0);
}

export function finishLesson(
  s: State,
  r: { lessonId: string; itemIds: string[]; mistakes: number; minutes: number; xp: number },
  today = dayKey(),
): State {
  const cards = { ...s.cards };
  for (const id of r.itemIds) {
    if (!cards[id]) cards[id] = newCard(today);
  }
  const prev = s.completed[r.lessonId];
  const completed = {
    ...s.completed,
    [r.lessonId]: { at: prev?.at ?? today, mistakes: prev ? Math.min(prev.mistakes, r.mistakes) : r.mistakes },
  };
  return addActivity({ ...s, cards, completed }, today, r.xp, r.minutes);
}

export function finishReview(
  s: State,
  r: { results: { itemId: string; correct: boolean }[]; minutes: number; xp: number },
  today = dayKey(),
): State {
  const cards = { ...s.cards };
  // Solo cuenta el PRIMER intento de cada palabra en la sesión.
  const seen = new Set<string>();
  for (const { itemId, correct } of r.results) {
    if (seen.has(itemId) || !cards[itemId]) continue;
    seen.add(itemId);
    cards[itemId] = review(cards[itemId], correct, today);
  }
  return addActivity({ ...s, cards }, today, r.xp, r.minutes);
}

export function dueCards(s: State, today = dayKey()) {
  return Object.entries(s.cards)
    .filter(([, c]) => isDue(c, today))
    .sort(([, a], [, b]) => a.box - b.box || a.due.localeCompare(b.due))
    .map(([id]) => id);
}

export function stats(s: State, today = dayKey()) {
  const cards = Object.values(s.cards);
  return {
    words: cards.length,
    mastered: cards.filter((c) => c.box >= MASTERED_BOX).length,
    lessons: Object.keys(s.completed).length,
    minutesToday: s.minutes[today] ?? 0,
    totalMinutes: Math.round(Object.values(s.minutes).reduce((a, b) => a + b, 0)),
    streak: currentStreak(s, today),
  };
}

/** Últimos 7 días de minutos, del más viejo a hoy. */
export function lastWeek(s: State, today = dayKey()) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today, i - 6);
    return { day: d, minutes: s.minutes[d] ?? 0 };
  });
}

/** Carga datos guardados de forma tolerante (por si en el futuro cambia el formato). */
export function hydrate(raw: string | null): State {
  const base = initialState();
  if (!raw) return base;
  try {
    const data = JSON.parse(raw) as Partial<State>;
    return {
      ...base,
      ...data,
      profile: { ...base.profile, ...data.profile },
      streak: { ...base.streak, ...data.streak },
      settings: { ...base.settings, ...data.settings },
      version: 1,
    };
  } catch {
    return base;
  }
}
