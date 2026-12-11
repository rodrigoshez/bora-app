import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { Text } from 'react-native';
import { LessonPlayer, type LessonSummary } from '@/components/LessonPlayer';
import { getLesson, itemsUpTo } from '@/content';
import { planLesson } from '@/engine/plan';
import { finishLesson, lessonXp } from '@/engine/progress';
import { personalizeDeep } from '@/engine/text';
import { getState, update } from '@/lib/store';

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = getLesson(id);

  // Se arma una sola vez al abrir la lección (con tu nombre y tu forma obrigado/a).
  const steps = useMemo(() => {
    if (!lesson) return [];
    const p = getState().profile;
    const pool = personalizeDeep(itemsUpTo(lesson.id), p);
    return planLesson(personalizeDeep(lesson, p), pool);
  }, [lesson]);

  const onFinish = useCallback(
    (s: LessonSummary) => {
      if (!lesson) return 0;
      const xp = lessonXp(s.mistakes, Boolean(lesson.mission));
      update((st) => finishLesson(st, { lessonId: lesson.id, itemIds: lesson.items.map((i) => i.id), mistakes: s.mistakes, minutes: s.minutes, xp }));
      return xp;
    },
    [lesson],
  );

  if (!lesson) return <Text>Lección no encontrada</Text>;

  return (
    <LessonPlayer
      steps={steps}
      onFinish={onFinish}
      onExit={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      finishTitle={lesson.mission ? '¡Misión cumplida! 🏆' : undefined}
    />
  );
}
