import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { Option } from '@/components/exercises/shared';
import { Mascot } from '@/components/Mascot';
import { ProgressBar } from '@/components/ProgressBar';
import { currentLevel, lessons, levelInfo, levelProgress, units } from '@/content';
import { lastWeek, stats } from '@/engine/progress';
import { currentVoiceLabel, speak } from '@/lib/speech';
import { resetAll, update, useAppState } from '@/lib/store';
import { colors, radius, fonts } from '@/theme';

const WEEKDAYS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

export default function Profile() {
  const state = useAppState();
  const s = stats(state);
  const week = lastWeek(state);
  const maxMin = Math.max(state.profile.goal, ...week.map((d) => d.minutes));
  const [confirmReset, setConfirmReset] = useState(false);
  const [voice, setVoice] = useState('…');

  useEffect(() => {
    currentVoiceLabel().then(setVoice);
  }, []);

  const totalDone = lessons.filter((l) => state.completed[l.id]).length;
  const progress = levelProgress(state.completed);
  const level = currentLevel(state.completed);
  const levelDone = (lv: string) => progress.some((p) => p.level === lv && p.done === p.total);
  const achievements = [
    { emoji: '👣', title: 'Primer paso', desc: 'Completa tu primera lección', got: s.lessons >= 1 },
    { emoji: '👋', title: 'Ya me presento', desc: 'Termina la unidad 1', got: units[0].lessons.every((l) => state.completed[l.id]) },
    { emoji: '🔥', title: 'Semana de fuego', desc: 'Racha de 7 días', got: state.streak.best >= 7 },
    { emoji: '📚', title: '50 palabras', desc: 'Aprende 50 palabras o frases', got: s.words >= 50 },
    { emoji: '🧠', title: 'Memoria de tucán', desc: 'Domina 20 palabras', got: s.mastered >= 20 },
    { emoji: '⏱️', title: '10 horas', desc: 'Estudia 600 minutos en total', got: s.totalMinutes >= 600 },
    { emoji: '🏆', title: 'Misionero', desc: 'Completa 3 misiones', got: lessons.filter((l) => l.mission && state.completed[l.id]).length >= 3 },
    { emoji: '🗓️', title: 'Un mes seguido', desc: 'Racha de 30 días', got: state.streak.best >= 30 },
    { emoji: '🌱', title: 'A1 completo', desc: 'Termina el nivel básico', got: levelDone('A1') },
    { emoji: '🌿', title: 'A2 completo', desc: 'Termina el nivel elemental', got: levelDone('A2') },
    { emoji: '🌳', title: '¡Meta B1!', desc: 'Termina el nivel intermedio', got: levelDone('B1') },
    { emoji: '🚀', title: '¡B2!', desc: 'Termina el nivel intermedio alto', got: levelDone('B2') },
    { emoji: '💼', title: 'Listo para la entrevista', desc: 'Completa la misión de entrevista', got: Boolean(state.completed['b1-u16-m']) },
  ];

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Mascot size={110} mood="happy" />
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{state.profile.name || 'Tú'}</Text>
            <Text style={styles.sub}>Aprendiendo portugués de Brasil 🇧🇷</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.h3}>Tu camino a B2</Text>
          {progress.map((p) => {
            const info = levelInfo[p.level];
            const complete = p.done === p.total;
            return (
              <View key={p.level} style={{ gap: 4 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Text style={[styles.level, p.level === level && !complete ? null : styles.levelDim]}>
                    {info.emoji} {p.level}
                  </Text>
                  <ProgressBar value={p.done / p.total} color={complete ? colors.green : undefined} />
                  <Text style={styles.levelNext}>{complete ? '✅' : `${Math.round((p.done / p.total) * 100)}%`}</Text>
                </View>
                {p.level === level && !complete ? <Text style={styles.small}>Al terminarlo: {info.can}</Text> : null}
              </View>
            );
          })}
          <Text style={styles.small}>
            {totalDone} de {lessons.length} lecciones
          </Text>
        </View>

        <View style={styles.grid}>
          <Stat emoji="🔥" value={s.streak} label="Racha" />
          <Stat emoji="🏅" value={state.streak.best} label="Mejor racha" />
          <Stat emoji="⭐" value={state.xp} label="XP total" />
          <Stat emoji="⏱️" value={s.totalMinutes} label="Minutos" />
          <Stat emoji="📚" value={s.words} label="Palabras" />
          <Stat emoji="🧠" value={s.mastered} label="Dominadas" />
        </View>

        <View style={styles.card}>
          <Text style={styles.h3}>Esta semana</Text>
          <View style={styles.chart}>
            {week.map((d) => {
              const [y, m, day] = d.day.split('-').map(Number);
              const wd = new Date(y, m - 1, day).getDay();
              const met = d.minutes >= state.profile.goal;
              return (
                <View key={d.day} style={styles.barCol}>
                  <Text style={styles.barValue}>{d.minutes ? Math.round(d.minutes) : ''}</Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.bar, { height: `${(d.minutes / maxMin) * 100}%`, backgroundColor: met ? colors.green : colors.yellow }]} />
                  </View>
                  <Text style={styles.barLabel}>{WEEKDAYS[wd]}</Text>
                </View>
              );
            })}
          </View>
          <Text style={styles.small}>Meta: {state.profile.goal} min al día · verde = meta cumplida</Text>
        </View>

        <Text style={styles.h2}>Logros</Text>
        <View style={styles.badges}>
          {achievements.map((a) => (
            <View key={a.title} style={[styles.badge, !a.got && { opacity: 0.4 }]}>
              <Text style={{ fontSize: 30 }}>{a.got ? a.emoji : '🔒'}</Text>
              <Text style={styles.badgeTitle}>{a.title}</Text>
              <Text style={styles.badgeDesc}>{a.desc}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.h2}>Ajustes</Text>
        <View style={styles.card}>
          <Text style={styles.h3}>¿Cómo agradeces?</Text>
          <View style={styles.row2}>
            {(['m', 'f'] as const).map((g) => (
              <View key={g} style={{ flex: 1 }}>
                <Option
                  label={g === 'm' ? 'Obrigado' : 'Obrigada'}
                  state={state.profile.gender === g ? 'selected' : 'idle'}
                  onPress={() => update((st) => ({ ...st, profile: { ...st.profile, gender: g } }))}
                />
              </View>
            ))}
          </View>
          <Text style={styles.h3}>Sonidos</Text>
          <View style={styles.row2}>
            {([true, false] as const).map((on) => (
              <View key={String(on)} style={{ flex: 1 }}>
                <Option
                  label={on ? '🔊 Activados' : '🔇 Silencio'}
                  state={state.settings.sound === on ? 'selected' : 'idle'}
                  onPress={() => update((st) => ({ ...st, settings: { ...st.settings, sound: on } }))}
                />
              </View>
            ))}
          </View>
          <Text style={styles.h3}>Meta diaria</Text>
          <View style={styles.row2}>
            {[15, 30, 45, 60].map((g) => (
              <View key={g} style={{ flex: 1 }}>
                <Option label={`${g}`} sub="min" state={state.profile.goal === g ? 'selected' : 'idle'} onPress={() => update((st) => ({ ...st, profile: { ...st.profile, goal: g } }))} />
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.blueSoft, borderColor: colors.blueSoft }]}>
          <Text style={styles.h3}>🎧 Voz</Text>
          <Text style={styles.body}>
            Usando: <Text style={{ fontFamily: fonts.w900 }}>{voice}</Text>
          </Text>
          <Button
            title="Probar voz"
            variant="blue"
            onPress={async () => {
              setVoice(await currentVoiceLabel());
              speak('Oi! Tudo bem? Eu sou o Tuca. Vamos aprender português juntos!');
            }}
          />
          <Text style={styles.body}>
            Para que suene natural, descarga la voz Luciana en versión Premium o Mejorada (pesa unos cientos de MB, mejor con Wi-Fi):
          </Text>
          <Text style={styles.small}>🇲🇽 Ajustes → Accesibilidad → Contenido leído → Voces → Portugués → Luciana</Text>
          <Text style={styles.small}>🇺🇸 Settings → Accessibility → Spoken Content → Voices → Portuguese → Luciana</Text>
          <Text style={styles.small}>Después toca “Probar voz”: debe decir Premium o Mejorada.</Text>
        </View>

        {confirmReset ? (
          <View style={[styles.card, { borderColor: colors.orange }]}>
            <Text style={styles.body}>¿Seguro? Se borra todo tu progreso de este teléfono.</Text>
            <Button
              title="Sí, borrar todo"
              variant="danger"
              onPress={() => {
                resetAll();
                router.replace('/onboarding');
              }}
            />
            <Button title="Cancelar" variant="ghost" onPress={() => setConfirmReset(false)} />
          </View>
        ) : (
          <Button title="Reiniciar progreso" variant="ghost" onPress={() => setConfirmReset(true)} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ emoji, value, label }: { emoji: string; value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={{ fontSize: 22 }}>{emoji}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, gap: 16, paddingBottom: 60 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { fontSize: 28, fontFamily: fonts.w900, color: colors.ink },
  sub: { fontSize: 15, fontFamily: fonts.w600, color: colors.inkSoft },
  card: { backgroundColor: '#fff', borderRadius: radius.lg, borderWidth: 2, borderColor: colors.line, padding: 16, gap: 10 },
  h2: { fontSize: 20, fontFamily: fonts.w900, color: colors.ink, marginTop: 4 },
  h3: { fontSize: 16, fontFamily: fonts.w900, color: colors.ink },
  body: { fontSize: 15, fontFamily: fonts.w600, color: colors.ink, lineHeight: 21 },
  small: { fontSize: 13, fontFamily: fonts.w600, color: colors.inkSoft },
  level: { fontSize: 18, fontFamily: fonts.w900, color: colors.green },
  levelDim: { color: colors.inkSoft },
  levelNext: { fontSize: 15, fontFamily: fonts.w900, color: colors.inkSoft },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { width: '31%', flexGrow: 1, backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, padding: 10, alignItems: 'center' },
  statValue: { fontSize: 22, fontFamily: fonts.w900, color: colors.ink },
  statLabel: { fontSize: 12, fontFamily: fonts.w700, color: colors.inkSoft },
  chart: { flexDirection: 'row', height: 130, gap: 8, alignItems: 'flex-end' },
  barCol: { flex: 1, alignItems: 'center', height: '100%' },
  barValue: { fontSize: 11, fontFamily: fonts.w800, color: colors.inkSoft, height: 16 },
  barTrack: { flex: 1, width: '70%', justifyContent: 'flex-end', backgroundColor: '#F4EFE5', borderRadius: 6, overflow: 'hidden' },
  bar: { width: '100%', borderRadius: 6 },
  barLabel: { fontSize: 12, fontFamily: fonts.w800, color: colors.inkSoft, marginTop: 4 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badge: { width: '47%', flexGrow: 1, backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, padding: 12, alignItems: 'center', gap: 2 },
  badgeTitle: { fontSize: 14, fontFamily: fonts.w900, color: colors.ink, textAlign: 'center' },
  badgeDesc: { fontSize: 12, fontFamily: fonts.w600, color: colors.inkSoft, textAlign: 'center' },
  row2: { flexDirection: 'row', gap: 8 },
});
