import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { userApi } from '../api/services';
import type { UserStats } from '../api/types';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import ProgressBar from '../components/ProgressBar';
import { LEVELS } from '../constants/levels';
import { useAuth } from '../context/AuthContext';
import type { MainTabScreenProps } from '../navigation/types';
import { colors, radius, shadow, spacing } from '../theme';

export default function StatsScreen(_props: MainTabScreenProps<'Stats'>) {
  const { user, signOut } = useAuth();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      setStats(await userApi.stats());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'İstatistikler yüklenemedi.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void load();
            }}
          />
        }
      >
        <Header title="İstatistik" subtitle={user ? `${user.username} • ${user.email}` : undefined} />

        {!stats && !error ? <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xxl }} /> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}

        {stats ? (
          <>
            <View style={styles.summaryRow}>
              <Summary label="Toplam Puan" value={stats.totalScore} />
              <Summary label="Çözülen Test" value={stats.completedQuizzes} />
              <Summary label="Bekleyen Yanlış" value={stats.mistakeCount} />
            </View>

            <Text style={styles.sectionTitle}>Seviye Bazında Başarı</Text>
            {stats.levels.map((l) => {
              const meta = LEVELS[l.level];
              return (
                <View key={l.level} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={[styles.cardTitle, { color: meta.color }]}>
                      Seviye {l.level}: {meta.name}
                      {stats.preferredLevel === l.level ? '  •  Seviyen' : ''}
                    </Text>
                    <Text style={styles.rate}>%{l.successRate}</Text>
                  </View>
                  <ProgressBar progress={l.successRate / 100} color={meta.color} />
                  <Text style={styles.cardMeta}>
                    {l.completedQuizzes} test • {l.correctAnswers}/{l.answeredQuestions} doğru • En iyi skor {l.bestScore}
                  </Text>
                </View>
              );
            })}

            <Text style={styles.sectionTitle}>Son Testler</Text>
            {stats.recentAttempts.length === 0 ? (
              <Text style={styles.muted}>Henüz tamamlanmış test yok.</Text>
            ) : (
              stats.recentAttempts.map((a) => (
                <View key={a.attemptId} style={styles.attempt}>
                  <View style={[styles.dot, { backgroundColor: LEVELS[a.level].color }]} />
                  <View style={styles.attemptBody}>
                    <Text style={styles.attemptTitle}>
                      {a.isReviewMode ? 'Tekrar • ' : ''}
                      {a.topicName ?? `Seviye ${a.level} karışık`}
                    </Text>
                    <Text style={styles.attemptMeta}>{new Date(a.completedAt).toLocaleString('tr-TR')}</Text>
                  </View>
                  <Text style={styles.attemptScore}>
                    {a.correctCount}/{a.totalQuestions} • +{a.score}
                  </Text>
                </View>
              ))
            )}
          </>
        ) : null}

        <PrimaryButton title="Çıkış Yap" variant="danger" onPress={() => void signOut()} style={{ marginTop: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Summary({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.summary}>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  error: { color: colors.danger, marginVertical: spacing.lg },
  summaryRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  summary: { flex: 1, backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, alignItems: 'center', ...shadow },
  summaryValue: { fontSize: 22, fontWeight: '800', color: colors.primary },
  summaryLabel: { fontSize: 11, color: colors.muted, marginTop: 2, textAlign: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: colors.text, marginTop: spacing.xl, marginBottom: spacing.md },
  card: { backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.md, ...shadow },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  cardTitle: { fontSize: 15, fontWeight: '800', flex: 1 },
  rate: { fontSize: 15, fontWeight: '800', color: colors.text },
  cardMeta: { fontSize: 12, color: colors.muted, marginTop: spacing.sm },
  muted: { color: colors.muted },
  attempt: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: spacing.md },
  attemptBody: { flex: 1 },
  attemptTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  attemptMeta: { fontSize: 12, color: colors.muted, marginTop: 2 },
  attemptScore: { fontSize: 13, fontWeight: '800', color: colors.text },
});
