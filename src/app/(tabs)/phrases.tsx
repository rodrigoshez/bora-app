import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BridgeTag } from '@/components/exercises/shared';
import { Mascot } from '@/components/Mascot';
import { SayText } from '@/components/Pronunciation';
import { units } from '@/content';
import { normalize, personalize } from '@/engine/text';
import { speak } from '@/lib/speech';
import { useAppState } from '@/lib/store';
import { colors, radius, fonts } from '@/theme';

/** Tu libreta: todo lo que ya aprendiste, agrupado por situación. Toca para escuchar. */
export default function Phrases() {
  const state = useAppState();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);

  const groups = useMemo(() => {
    const query = normalize(q, { accents: false });
    return units
      .map((u) => ({
        unit: u,
        items: u.lessons
          .flatMap((l) => l.items)
          .filter((it) => state.cards[it.id])
          .map((it) => ({ ...it, pt: personalize(it.pt, state.profile), es: personalize(it.es, state.profile), note: it.note && personalize(it.note, state.profile), say: it.say && personalize(it.say, state.profile) }))
          .filter((it) => !query || normalize(`${it.pt} ${it.es}`, { accents: false }).includes(query)),
      }))
      .filter((g) => g.items.length);
  }, [state.cards, state.profile, q]);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.head}>
        <Text style={styles.title}>Frases 💬</Text>
        <TextInput value={q} onChangeText={setQ} placeholder="Buscar en portugués o español…" placeholderTextColor="#B8AE9C" style={styles.search} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {groups.length === 0 ? (
          <View style={{ alignItems: 'center', gap: 8, marginTop: 30 }}>
            <Mascot size={120} mood={q ? 'think' : 'sleep'} />
            <Text style={styles.empty}>{q ? 'Nada por aquí 🤔' : 'Las frases que aprendas aparecerán aquí para que las tengas a mano.'}</Text>
          </View>
        ) : null}
        {groups.map(({ unit, items }) => (
          <View key={unit.id} style={{ gap: 8 }}>
            <Text style={styles.h2}>
              {unit.emoji} {unit.title}
            </Text>
            {items.map((it) => (
              <Pressable
                key={it.id}
                onPress={() => {
                  speak(it.pt);
                  setOpen(open === it.id ? null : it.id);
                }}
                style={styles.card}
              >
                <View style={styles.cardRow}>
                  <Text style={styles.speaker}>🔊</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pt}>{it.pt}</Text>
                    <Text style={styles.es}>{it.es}</Text>
                    {it.say ? <SayText say={`🗣️ ${it.say}`} size={14} /> : null}
                  </View>
                </View>
                {open === it.id && it.note ? (
                  <View style={styles.note}>
                    {it.bridge ? <BridgeTag bridge={it.bridge} /> : null}
                    <Text style={styles.noteText}>{it.note}</Text>
                  </View>
                ) : null}
              </Pressable>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  head: { padding: 20, paddingBottom: 8, gap: 12 },
  title: { fontSize: 30, fontFamily: fonts.w900, color: colors.ink },
  search: { backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, padding: 12, fontSize: 16, fontFamily: fonts.w600, color: colors.ink },
  content: { padding: 20, paddingTop: 8, gap: 20, paddingBottom: 60 },
  empty: { fontSize: 16, color: colors.inkSoft, fontFamily: fonts.w600, textAlign: 'center' },
  h2: { fontSize: 18, fontFamily: fonts.w900, color: colors.ink },
  card: { backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, padding: 12, gap: 10 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  speaker: { fontSize: 20 },
  pt: { fontSize: 17, fontFamily: fonts.w800, color: colors.ink },
  es: { fontSize: 14, fontFamily: fonts.w600, color: colors.inkSoft },
  note: { gap: 6, backgroundColor: colors.bg, borderRadius: radius.sm, padding: 10 },
  noteText: { fontSize: 15, fontFamily: fonts.w600, color: colors.ink },
});
