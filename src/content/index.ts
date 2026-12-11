import { u01 } from './a1/u01-oi.ts';
import { u02 } from './a1/u02-trabalho.ts';
import { u03 } from './a1/u03-numeros.ts';
import { u04 } from './a1/u04-cafe.ts';
import { u05 } from './a1/u05-dia.ts';
import { u06 } from './a1/u06-familia.ts';
import { u07 } from './a1/u07-gostos.ts';
import { u08 } from './a1/u08-cidade.ts';
import { u09 } from './a1/u09-fim-de-semana.ts';
import { pronunciation } from './pronunciation.ts';
import type { Item, Lesson, Unit } from './types';

export const units: Unit[] = [u01, u02, u03, u04, u05, u06, u07, u08, u09];

/** Próximas unidades, para que veas hacia dónde vas. */
export const upcoming = [
  { emoji: '🛍️', title: 'A2 · De compras', titlePt: 'Fazendo compras' },
  { emoji: '🩺', title: 'A2 · Salud y cuerpo', titlePt: 'Saúde' },
  { emoji: '✈️', title: 'A2 · Viajar por Brasil', titlePt: 'Viajando pelo Brasil' },
  { emoji: '💼', title: 'A2 · Juntas y correos', titlePt: 'Reuniões e e-mails' },
];

export const lessons: Lesson[] = units.flatMap((u) => u.lessons);

// Cada palabra lleva su pronunciación escrita (se mantiene en un archivo aparte).
for (const l of lessons) for (const it of l.items) it.say ??= pronunciation[it.id];

const lessonIndex = new Map(lessons.map((l, i) => [l.id, i]));
const unitOfLesson = new Map(units.flatMap((u) => u.lessons.map((l) => [l.id, u] as const)));
const itemIndex = new Map<string, Item>(lessons.flatMap((l) => l.items.map((i) => [i.id, i] as const)));

export const getLesson = (id: string) => lessons[lessonIndex.get(id) ?? -1];
export const getUnitOfLesson = (id: string) => unitOfLesson.get(id);
export const getItem = (id: string) => itemIndex.get(id);
export const allItems = () => [...itemIndex.values()];

/** Palabras de esta lección y de todas las anteriores (para distractores que ya conoces). */
export function itemsUpTo(lessonId: string) {
  const i = lessonIndex.get(lessonId) ?? 0;
  return lessons.slice(0, i + 1).flatMap((l) => l.items);
}

/** Una lección está desbloqueada si la anterior ya se completó (o si es la primera). */
export function isUnlocked(lessonId: string, completed: Record<string, unknown>) {
  const i = lessonIndex.get(lessonId) ?? 0;
  return i === 0 || Boolean(completed[lessons[i - 1].id]);
}

export function nextLesson(completed: Record<string, unknown>) {
  return lessons.find((l) => !completed[l.id]);
}
