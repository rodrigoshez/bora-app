/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { finishLesson, finishReview, currentStreak, dueCards, hydrate, initialState } from '../engine/progress.ts';
import { addDays, newCard, review } from '../engine/srs.ts';
import { check, personalize, tokenize } from '../engine/text.ts';
import { pickVoice, voiceLabel } from '../engine/voice.ts';

test('personalize resuelve género y nombre', () => {
  assert.equal(personalize('Obrigad{o|a}, {name}!', { name: 'Ana', gender: 'f' }), 'Obrigada, Ana!');
  assert.equal(personalize('programador{|a}', { name: 'Ana', gender: 'm' }), 'programador');
  assert.equal(personalize('programador{|a}', { name: 'Ana', gender: 'f' }), 'programadora');
});

test('check acepta respuestas sin puntuación y avisa de acentos', () => {
  assert.equal(check('oi, tudo bem', ['Oi, tudo bem?']), 'correct');
  assert.equal(check('ate amanha', ['Até amanhã!']), 'accent');
  assert.equal(check('bom dia', ['Boa noite!']), 'wrong');
  assert.equal(check('   ', ['Oi']), 'wrong');
  assert.deepEqual(tokenize('Oi, tudo bem?'), ['oi', 'tudo', 'bem']);
});

test('SRS: acertar espacia, fallar regresa a la caja 1', () => {
  const today = '2026-01-10';
  let c = newCard(today);
  assert.equal(c.due, '2026-01-11');
  c = review(c, true, '2026-01-11');
  assert.equal(c.box, 2);
  assert.equal(c.due, '2026-01-14');
  c = review(c, false, '2026-01-14');
  assert.equal(c.box, 1);
  assert.equal(c.due, '2026-01-15');
  assert.equal(c.misses, 1);
});

test('addDays cruza meses y años', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
});

test('racha: sube con días seguidos y se reinicia si saltas uno', () => {
  let s = initialState();
  const done = (st: typeof s, day: string) => finishLesson(st, { lessonId: day, itemIds: [], mistakes: 0, minutes: 5, xp: 10 }, day);
  s = done(s, '2026-01-01');
  s = done(s, '2026-01-01');
  s = done(s, '2026-01-02');
  assert.equal(s.streak.count, 2);
  assert.equal(currentStreak(s, '2026-01-03'), 2);
  assert.equal(currentStreak(s, '2026-01-04'), 0);
  s = done(s, '2026-01-05');
  assert.equal(s.streak.count, 1);
  assert.equal(s.streak.best, 2);
  assert.equal(s.minutes['2026-01-01'], 10);
  assert.equal(s.xp, 40);
});

test('terminar lección crea tarjetas y el repaso las mueve', () => {
  let s = finishLesson(initialState(), { lessonId: 'l1', itemIds: ['a', 'b'], mistakes: 1, minutes: 3, xp: 15 }, '2026-01-01');
  assert.deepEqual(dueCards(s, '2026-01-01'), []);
  assert.deepEqual(dueCards(s, '2026-01-02').sort(), ['a', 'b']);
  s = finishReview(s, { results: [{ itemId: 'a', correct: true }, { itemId: 'b', correct: false }, { itemId: 'a', correct: false }], minutes: 1, xp: 2 }, '2026-01-02');
  assert.equal(s.cards.a.box, 2, 'solo cuenta el primer intento');
  assert.equal(s.cards.b.box, 1);
});

test('hydrate tolera datos corruptos o viejos', () => {
  assert.deepEqual(hydrate('{oops'), initialState());
  const s = hydrate(JSON.stringify({ xp: 7, profile: { name: 'Leo' } }));
  assert.equal(s.xp, 7);
  assert.equal(s.profile.name, 'Leo');
  assert.equal(s.profile.goal, 30);
});

test('pickVoice prefiere Premium, luego Mejorada, y nunca una compacta', () => {
  const v = (identifier: string, quality = 'Default', language = 'pt-BR') => ({ identifier, quality, language, name: 'Luciana' });
  const compact = v('com.apple.voice.super-compact.pt-BR.Luciana');
  const enhanced = v('com.apple.voice.enhanced.pt-BR.Luciana', 'Enhanced');
  // expo-speech reporta las Premium como "Default"
  const premium = v('com.apple.voice.premium.pt-BR.Luciana');
  const portugal = v('com.apple.voice.premium.pt-PT.Joana', 'Default', 'pt-PT');
  assert.equal(pickVoice([compact]), undefined);
  assert.equal(pickVoice([v('com.apple.voice.super-compact.pt-BR.Luciana', 'Enhanced')]), undefined);
  assert.equal(pickVoice([compact, enhanced, portugal])?.identifier, enhanced.identifier);
  assert.equal(pickVoice([compact, enhanced, premium])?.identifier, premium.identifier);
  assert.equal(voiceLabel(premium), 'Luciana (Premium)');
  assert.equal(voiceLabel(undefined), 'Voz básica de iOS');
});
