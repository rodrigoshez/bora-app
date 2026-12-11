import { u01 } from './a1/u01-oi.ts';
import { u02 } from './a1/u02-trabalho.ts';
import { u03 } from './a1/u03-numeros.ts';
import { u04 } from './a1/u04-cafe.ts';
import { u05 } from './a1/u05-dia.ts';
import { u06 } from './a1/u06-familia.ts';
import { u07 } from './a1/u07-gostos.ts';
import { u08 } from './a1/u08-cidade.ts';
import { u09 } from './a1/u09-fim-de-semana.ts';
import { u10 } from './a2/u10-compras.ts';
import { u11 } from './a2/u11-saude.ts';
import { u12 } from './a2/u12-viagem.ts';
import { u13 } from './a2/u13-casa.ts';
import { u14 } from './a2/u14-infancia.ts';
import { u15 } from './a2/u15-reunioes.ts';
import { u16 } from './b1/u16-entrevista.ts';
import { u17 } from './b1/u17-opiniao.ts';
import { u18 } from './b1/u18-time-tech.ts';
import { u19 } from './b1/u19-planos.ts';
import { u20 } from './b1/u20-imprevistos.ts';
import { u21 } from './b1/u21-papo.ts';
import { u22 } from './b2/u22-noticias.ts';
import { u23 } from './b2/u23-negociacao.ts';
import { u24 } from './b2/u24-cultura.ts';
import { u25 } from './b2/u25-escrita.ts';
import { u26 } from './b2/u26-matizes.ts';
import { u27 } from './b2/u27-debate.ts';
import { pronunciation } from './pronunciation.ts';
import type { Item, Lesson, Unit } from './types';

export const units: Unit[] = [
  // A1
  u01, u02, u03, u04, u05, u06, u07, u08, u09,
  // A2
  u10, u11, u12, u13, u14, u15,
  // B1
  u16, u17, u18, u19, u20, u21,
  // B2
  u22, u23, u24, u25, u26, u27,
];

/** Próximas unidades, para que veas hacia dónde vas. */
export const upcoming: { emoji: string; title: string; titlePt: string }[] = [];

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

export type Level = Unit['level'];

/** Nombre y emoji de cada nivel, para los separadores del camino y el perfil. */
export const levelInfo: Record<Level, { emoji: string; name: string; can: string }> = {
  A1: { emoji: '🌱', name: 'Básico', can: 'Presentarte, pedir en un café y contar tu día.' },
  A2: { emoji: '🌿', name: 'Elemental', can: 'Comprar, viajar, ir al médico y escribir correos.' },
  B1: { emoji: '🌳', name: 'Intermedio', can: 'Hacer una entrevista, opinar y trabajar en un equipo brasileño.' },
  B2: { emoji: '🚀', name: 'Intermedio alto', can: 'Negociar, presentar, escribir formal y debatir con matices.' },
};

/** Niveles que tienen contenido, en orden. */
export const levels: Level[] = [...new Set(units.map((u) => u.level))];

/** Tu nivel actual: el de la próxima lección (o el último, si ya terminaste todo). */
export function currentLevel(completed: Record<string, unknown>): Level {
  const next = nextLesson(completed);
  return (next ? getUnitOfLesson(next.id)?.level : units.at(-1)?.level) ?? 'A1';
}

/** Lecciones completadas por nivel. */
export function levelProgress(completed: Record<string, unknown>) {
  return levels.map((level) => {
    const ls = units.filter((u) => u.level === level).flatMap((u) => u.lessons);
    return { level, total: ls.length, done: ls.filter((l) => completed[l.id]).length };
  });
}
