import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { LessonPlayer, type LessonSummary } from '@/components/LessonPlayer';
import { allItems, getItem } from '@/content';
import { planReview } from '@/engine/plan';
import { dueCards, finishReview } from '@/engine/progress';
import { personalizeDeep, shuffle } from '@/engine/text';
import { getState, update } from '@/lib/store';

/** Sesión de repaso. `mode=free` practica palabras al azar aunque no toque repasarlas. */
export default function ReviewSession() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();

  const steps = useMemo(() => {
    const st = getState();
    const p = st.profile;
    const ids = mode === 'free' ? shuffle(Object.keys(st.cards)).slice(0, 10) : dueCards(st);
    const learned = Object.keys(st.cards)
      .map(getItem)
      .filter((x) => x !== undefined);
    const pool = personalizeDeep(learned.length >= 6 ? learned : allItems(), p);
    return planReview(ids, (id) => {
      const it = getItem(id);
      return it ? personalizeDeep(it, p) : undefined;
    }, pool);
  }, [mode]);

  const onFinish = useCallback(
    (s: LessonSummary) => {
      const xp = Math.max(5, s.results.filter((r) => r.correct).length * 2);
      // En práctica libre no se mueve el calendario de repaso.
      update((st) => finishReview(st, { results: mode === 'free' ? [] : s.results, minutes: s.minutes, xp }));
      return xp;
    },
    [mode],
  );

  return <LessonPlayer steps={steps} onFinish={onFinish} onExit={() => (router.canGoBack() ? router.back() : router.replace('/'))} finishTitle="¡Repaso completado! 🧠" />;
}
