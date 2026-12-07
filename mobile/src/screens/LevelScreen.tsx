import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { levelsApi } from '../api/services';
import type { Topic } from '../api/types';
import PrimaryButton from '../components/PrimaryButton';
import { LEVELS } from '../constants/levels';
import type { MainStackScreenProps } from '../navigation/types';
import { colors, radius, shadow, spacing } from '../theme';

const COUNTS: (5 | 10)[] = [5, 10];

export default function LevelScreen({ navigation, route }: MainStackScreenProps<'Level'>) {
  const { level } = route.params;
  const meta = LEVELS[level];
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [topicId, setTopicId] = useState<number | null>(null);
  const [count, setCount] = useState<5 | 10>(10);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setTopics(await levelsApi.topics(level));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Konular yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    navigation.setOptions({ title: `Seviye ${level}: ${meta.name}` });
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  const totalQuestions = topics.reduce((sum, t) => sum + t.questionCount, 0);
  const selectedTopic = topics.find((t) => t.id === topicId) ?? null;
  const available = selectedTopic ? selectedTopic.questionCount : totalQuestions;

  const start = () =>
    navigation.navigate('Quiz', {
      level,
      topicId,
      questionCount: count,
      title: selectedTopic ? selectedTopic.name : `Seviye ${level} Quiz`,
    });

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.banner, { backgroundColor: meta.softColor }]}>
          <Ionicons name={meta.icon} size={28} color={meta.color} />
          <View style={styles.bannerText}>
            <Text style={[styles.bannerTitle, { color: meta.color }]}>
              {meta.name} ({meta.english})
            </Text>
            <Text style={styles.bannerSub}>Her doğru cevap {meta.points} puan. Yanlışlar puan düşürmez.</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Konu</Text>
        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginVertical: spacing.xl }} />
        ) : error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <PrimaryButton title="Tekrar dene" variant="secondary" onPress={() => void load()} />
          </View>
        ) : (
          <>
            <TopicRow
              title="Tüm konular (karışık)"
              subtitle={`${totalQuestions} soruluk havuz`}
              selected={topicId === null}
              color={meta.color}
              onPress={() => setTopicId(null)}
            />
            {topics.map((t) => (
              <TopicRow
                key={t.id}
                title={t.name}
                subtitle={`${t.description} • ${t.questionCount} soru`}
                selected={topicId === t.id}
                color={meta.color}
                onPress={() => setTopicId(t.id)}
              />
            ))}
          </>
        )}

        <Text style={styles.sectionTitle}>Soru sayısı</Text>
        <View style={styles.countRow}>
          {COUNTS.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCount(c)}
              style={[styles.countChip, count === c && { backgroundColor: meta.color, borderColor: meta.color }]}
            >
              <Text style={[styles.countText, count === c && { color: '#FFFFFF' }]}>{c} soru</Text>
            </Pressable>
          ))}
        </View>
        {!loading && available > 0 && available < count ? (
          <Text style={styles.note}>Bu seçimde {available} soru var; testte {available} soru sorulacak.</Text>
        ) : null}

        <PrimaryButton
          title="Teste Başla"
          onPress={start}
          disabled={loading || !!error || available === 0}
          style={{ marginTop: spacing.xl }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function TopicRow(props: { title: string; subtitle: string; selected: boolean; color: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={props.onPress}
      style={[styles.topic, props.selected && { borderColor: props.color }]}
      accessibilityRole="radio"
      accessibilityState={{ selected: props.selected }}
    >
      <Ionicons
        name={props.selected ? 'radio-button-on' : 'radio-button-off'}
        size={22}
        color={props.selected ? props.color : colors.muted}
      />
      <View style={styles.topicBody}>
        <Text style={styles.topicTitle}>{props.title}</Text>
        <Text style={styles.topicSub}>{props.subtitle}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  banner: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: spacing.lg },
  bannerText: { flex: 1, marginLeft: spacing.md },
  bannerTitle: { fontSize: 17, fontWeight: '800' },
  bannerSub: { fontSize: 13, color: colors.text, marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text, marginTop: spacing.xl, marginBottom: spacing.md },
  topic: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: 'transparent',
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadow,
  },
  topicBody: { flex: 1, marginLeft: spacing.md },
  topicTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  topicSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  countRow: { flexDirection: 'row', gap: spacing.md },
  countChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  countText: { fontSize: 15, fontWeight: '700', color: colors.text },
  note: { marginTop: spacing.sm, fontSize: 13, color: colors.muted },
  errorBox: { backgroundColor: colors.dangerSoft, borderRadius: radius.md, padding: spacing.md },
  errorText: { color: colors.danger, marginBottom: spacing.md },
});
