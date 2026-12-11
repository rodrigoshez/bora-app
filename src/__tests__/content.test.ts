/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lessons, units } from '../content/index.ts';
import { pronunciation } from '../content/pronunciation.ts';
import type { Step } from '../content/types';
import { normalize, personalizeDeep, tokenize } from '../engine/text.ts';

const where = (l: string, i: number, s: Step) => `${l} paso ${i} (${s.kind})`;

test('ids de lecciones y palabras son únicos', () => {
  const lessonIds = lessons.map((l) => l.id);
  assert.equal(new Set(lessonIds).size, lessonIds.length);
  const itemIds = lessons.flatMap((l) => l.items.map((i) => i.id));
  const dup = itemIds.filter((id, i) => itemIds.indexOf(id) !== i);
  assert.deepEqual(dup, []);
});

test('cada unidad termina con una misión', () => {
  for (const u of units) assert.ok(u.lessons.at(-1)?.mission, u.id);
});

test('los ejercicios están bien formados', () => {
  for (const l of lessons) {
    l.steps.forEach((s, i) => {
      const at = where(l.id, i, s);
      if (s.kind === 'choice' || s.kind === 'fill') {
        assert.ok(s.options.length >= 2, at);
        assert.equal(new Set(s.options).size, s.options.length, `${at}: opciones repetidas`);
      }
      if (s.kind === 'fill') assert.equal(s.pt.split('___').length, 2, `${at}: debe tener un solo ___`);
      if (s.kind === 'match') {
        assert.equal(new Set(s.pairs.map((p) => p.pt)).size, s.pairs.length, at);
        assert.equal(new Set(s.pairs.map((p) => p.es)).size, s.pairs.length, at);
      }
      if (s.kind === 'dialogue') {
        for (const line of s.lines) if (line.who === 'me') assert.equal(line.options.filter((o) => o.ok).length, 1, at);
      }
    });
  }
});

test('la personalización no deja marcas sin resolver', () => {
  for (const gender of ['m', 'f'] as const) {
    const text = JSON.stringify(personalizeDeep(units, { name: 'Sam', gender }));
    const left = text.match(/\{[^}"]*\}/g);
    assert.equal(left, null, `marcas sin resolver: ${left}`);
  }
});

test('cada palabra trae su pronunciación escrita', () => {
  for (const l of lessons) {
    for (const it of l.items) {
      assert.ok(it.say && it.say.trim(), `falta pronunciación para ${it.id}`);
      const gendered = /\{[^}]*\|[^}]*\}/;
      if (gendered.test(it.pt)) assert.match(it.say, gendered, `${it.id}: la pronunciación debe variar por género`);
    }
  }
});

test('no hay pronunciaciones de palabras que no existen', () => {
  const ids = new Set(lessons.flatMap((l) => l.items.map((i) => i.id)));
  assert.deepEqual(Object.keys(pronunciation).filter((id) => !ids.has(id)), []);
});

test('las fichas extra de ordenar no están en la respuesta', () => {
  for (const gender of ['m', 'f'] as const) {
    for (const l of personalizeDeep(lessons, { name: 'Sam', gender })) {
      l.steps.forEach((s, i) => {
        if ((s.kind === 'build' || s.kind === 'listen') && s.extra) {
          const words = new Set(tokenize(s.pt).map((w) => normalize(w)));
          const clash = s.extra.filter((w) => words.has(normalize(w)));
          assert.deepEqual(clash, [], where(l.id, i, s));
        }
      });
    }
  }
});
