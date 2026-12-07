import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { quizApi } from '../api/services';
import type { Level, Mistake } from '../api/types';
import AnswerReviewItem from '../components/AnswerReviewItem';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import { LEVEL_LIST, LEVELS } from '../constants/levels';
import type { MainTabScreenProps } from '../navigation/types';
import { colors, radius, spacing } from '../theme';

type Filter = Level | 'all';

export default function MistakesScreen({ navigation }: MainTabScreenProps<'Mistakes'>) {
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');

  const load = useCallback(async () => {
    setError(null);
    try {
      setMistakes(await quizApi.mistakes());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Yanlışlar yüklenemedi.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const visible = filter === 'all' ? mistakes : mistakes.filter((m) => m.level === filter);
  const countFor = (level: Level) => mistakes.filter((m) => m.level === level).length;

  const startReview = (level: Level) =>
    navigation.navigate('Quiz', {
      level,
      questionCount: 10,
      mistakesOnly: true,
      title: `Tekrar: ${LEVELS[level].name}`,
    });

  const header = (
    <View>
      <Header title="Yanlışlarım" subtitle="Son cevabın yanlış olan sorular. Doğru bildiğinde listeden çıkar." />

      <View style={styles.reviewRow}>
        {LEVEL_LIST.map((meta) => {
          const count = countFor(meta.level);
          return (
            <Pressable
              key={meta.level}
              disabled={count === 0}
              onPress={() => startReview(meta.level)}
              style={[styles.reviewCard, { backgroundColor: meta.softColor, opacity: count === 0 ? 0.5 : 1 }]}
            >
              <Ionicons name="refresh" size={18} color={meta.color} />
              <Text style={[styles.reviewTitle, { color: meta.color }]}>{meta.name}</Text>
              <Text style={styles.reviewSub}>{count} soru • Tekrar çöz</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.filterRow}>
        {(['all', 1, 2, 3] as Filter[]).map((f) => (
          <Pressable
            key={String(f)}
            onPress={() => setFilter(f)}
            style={[styles.chip, filter === f && styles.chipActive]}
          >
            <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>
              {f === 'all' ? 'Tümü' : LEVELS[f].name}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <FlatList
        data={visible}
        keyExtractor={(m) => m.questionId}
        contentContainerStyle={styles.content}
        ListHeaderComponent={header}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void load();
            }}
          />
        }
        ListEmptyComponent={
          error ? (
            <View style={styles.empty}>
              <Text style={styles.errorText}>{error}</Text>
              <PrimaryButton title="Tekrar dene" variant="secondary" onPress={() => void load()} />
            </View>
          ) : (
            <View style={styles.empty}>
              <Ionicons name="checkmark-done-circle-outline" size={56} color={colors.success} />
              <Text style={styles.emptyTitle}>Tekrar edilecek yanlış yok</Text>
              <Text style={styles.emptyText}>Test çözdükçe yanlış yaptığın sorular burada listelenir.</Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <AnswerReviewItem
            topicName={`${LEVELS[item.level].name} • ${item.topicName}`}
            questionText={item.questionText}
            options={item.options}
            selectedOption={item.lastSelectedOption}
            correctOption={item.correctOption}
            explanation={item.turkishExplanation}
            footer={`Toplam ${item.wrongCount} kez yanlış cevaplandı`}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center' },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  reviewRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  reviewCard: { flex: 1, borderRadius: radius.md, padding: spacing.md },
  reviewTitle: { fontSize: 15, fontWeight: '800', marginTop: spacing.xs },
  reviewSub: { fontSize: 11, color: colors.text, marginTop: 2 },
  filterRow: { flexDirection: 'row', gap: spacing.sm, marginVertical: spacing.lg },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: '700', color: colors.text },
  chipTextActive: { color: '#FFFFFF' },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: colors.text, marginTop: spacing.md },
  emptyText: { fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: spacing.xs },
  errorText: { color: colors.danger, marginBottom: spacing.md, textAlign: 'center' },
});
