import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bubble } from '@/components/Bubble';
import { Button } from '@/components/Button';
import { getItem } from '@/content';
import { dueCards } from '@/engine/progress';
import { MASTERED_BOX } from '@/engine/srs';
import { personalize } from '@/engine/text';
import { useAppState } from '@/lib/store';
import { colors, radius, fonts } from '@/theme';

const BOX_LABELS = ['', 'Nuevas', 'Aprendiendo', 'Aprendiendo', 'Casi', 'Dominadas', 'Dominadas', 'Dominadas', 'Dominadas'];

export default function Review() {
  const state = useAppState();
  const due = dueCards(state);
  const cards = Object.entries(state.cards);
  const buckets = [
    { label: 'Nuevas', color: colors.blue, n: cards.filter(([, c]) => c.box <= 1).length },
    { label: 'Aprendiendo', color: colors.orange, n: cards.filter(([, c]) => c.box > 1 && c.box < MASTERED_BOX).length },
    { label: 'Dominadas', color: colors.green, n: cards.filter(([, c]) => c.box >= MASTERED_BOX).length },
  ];
  const hardest = cards
    .filter(([, c]) => c.misses > 0)
    .sort(([, a], [, b]) => b.misses - a.misses)
    .slice(0, 5);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Repaso 🧠</Text>

        <Bubble mood={cards.length === 0 ? 'sleep' : due.length ? 'think' : 'cheer'}>
          <Text style={styles.say}>
            {cards.length === 0
              ? 'Cuando completes tu primera lección, aquí aparecerán las palabras para repasar.'
              : due.length
                ? `Tienes ${due.length} ${due.length === 1 ? 'palabra' : 'palabras'} por repasar. ¡Repasar justo a tiempo es lo que hace que no se te olviden!`
                : 'Estás al día. 🎉 Vuelve mañana o haz práctica libre.'}
          </Text>
        </Bubble>

        <View style={{ gap: 12 }}>
          {due.length ? <Button title={`Repasar ${Math.min(due.length, 15)} palabras`} onPress={() => router.push('/review-session')} /> : null}
          {cards.length >= 4 ? (
            <Button title="Práctica libre" variant="secondary" onPress={() => router.push({ pathname: '/review-session', params: { mode: 'free' } })} />
          ) : null}
        </View>

        {cards.length ? (
          <>
            <Text style={styles.h2}>Tu vocabulario</Text>
            <View style={styles.buckets}>
              {buckets.map((b) => (
                <View key={b.label} style={[styles.bucket, { borderColor: b.color }]}>
                  <Text style={[styles.bucketN, { color: b.color }]}>{b.n}</Text>
                  <Text style={styles.bucketLabel}>{b.label}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {hardest.length ? (
          <>
            <Text style={styles.h2}>Las que más se te resisten</Text>
            {hardest.map(([id, c]) => {
              const it = getItem(id);
              if (!it) return null;
              return (
                <View key={id} style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pt}>{personalize(it.pt, state.profile)}</Text>
                    <Text style={styles.es}>{personalize(it.es, state.profile)}</Text>
                  </View>
                  <Text style={styles.badge}>{BOX_LABELS[c.box] ?? ''}</Text>
                </View>
              );
            })}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, gap: 18, paddingBottom: 60 },
  title: { fontSize: 30, fontFamily: fonts.w900, color: colors.ink },
  say: { fontSize: 16, fontFamily: fonts.w700, color: colors.ink, lineHeight: 22 },
  h2: { fontSize: 20, fontFamily: fonts.w900, color: colors.ink, marginTop: 8 },
  buckets: { flexDirection: 'row', gap: 10 },
  bucket: { flex: 1, borderWidth: 2, borderRadius: radius.md, padding: 12, alignItems: 'center', backgroundColor: '#fff' },
  bucketN: { fontSize: 28, fontFamily: fonts.w900 },
  bucketLabel: { fontSize: 13, fontFamily: fonts.w800, color: colors.inkSoft },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 12, borderRadius: radius.md, borderWidth: 2, borderColor: colors.line },
  pt: { fontSize: 17, fontFamily: fonts.w800, color: colors.ink },
  es: { fontSize: 14, fontFamily: fonts.w600, color: colors.inkSoft },
  badge: { fontSize: 12, fontFamily: fonts.w800, color: colors.orange },
});
