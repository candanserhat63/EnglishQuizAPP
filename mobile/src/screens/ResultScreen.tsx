import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { userApi } from '../api/services';
import AnswerReviewItem from '../components/AnswerReviewItem';
import PrimaryButton from '../components/PrimaryButton';
import ProgressBar from '../components/ProgressBar';
import { LEVELS } from '../constants/levels';
import { useAuth } from '../context/AuthContext';
import type { MainStackScreenProps } from '../navigation/types';
import { colors, radius, shadow, spacing } from '../theme';

export default function ResultScreen({ navigation, route }: MainStackScreenProps<'Result'>) {
  const { result } = route.params;
  const { user, setUser } = useAuth();
  const meta = LEVELS[result.level];
  const [upgrading, setUpgrading] = useState(false);
  const [upgraded, setUpgraded] = useState(false);

  const suggested = result.suggestedLevel ? LEVELS[result.suggestedLevel] : null;
  const alreadyThere = !!(suggested && user && user.preferredLevel >= suggested.level);
  const showLevelUp = result.levelUpSuggested && suggested && !alreadyThere;

  const acceptLevelUp = async () => {
    if (!suggested) return;
    setUpgrading(true);
    try {
      setUser(await userApi.updatePreferredLevel(suggested.level));
      setUpgraded(true);
    } catch (e) {
      Alert.alert('Seviye güncellenemedi', e instanceof Error ? e.message : 'Lütfen tekrar deneyin.');
    } finally {
      setUpgrading(false);
    }
  };

  const headline =
    result.successRate >= 80 ? 'Harika iş!' : result.successRate >= 50 ? 'İyi gidiyorsun!' : 'Pratik yapmaya devam!';

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.headline}>{headline}</Text>
          <Text style={styles.sub}>
            Seviye {result.level}: {meta.name}
            {result.isReviewMode ? ' • Tekrar Modu' : ''}
          </Text>
          <Text style={styles.score}>+{result.score}</Text>
          <Text style={styles.scoreLabel}>puan kazandın • Toplam {result.totalScore}</Text>
          <View style={styles.progressWrap}>
            <ProgressBar progress={result.successRate / 100} color={meta.color} height={10} />
            <Text style={styles.rate}>%{result.successRate} başarı</Text>
          </View>
          <View style={styles.statsRow}>
            <Stat label="Doğru" value={result.correctCount} color={colors.success} />
            <Stat label="Yanlış" value={result.wrongCount} color={colors.danger} />
            <Stat label="Boş" value={result.unansweredCount} color={colors.warning} />
          </View>
        </View>

        {showLevelUp && suggested ? (
          <View style={[styles.levelUp, { borderColor: suggested.color }]}>
            <Ionicons name="trophy" size={28} color={suggested.color} />
            <View style={styles.levelUpBody}>
              {upgraded ? (
                <Text style={styles.levelUpTitle}>Seviyen {suggested.name} olarak güncellendi! 🎉</Text>
              ) : (
                <>
                  <Text style={styles.levelUpTitle}>Bir üst seviyeye hazırsın!</Text>
                  <Text style={styles.levelUpText}>
                    Son 2 testte %80 ve üzeri başarı yakaladın. Seviye {suggested.level}: {suggested.name} seviyesine geçmek ister
                    misin?
                  </Text>
                  <PrimaryButton
                    title={`${suggested.name} seviyesine geç`}
                    onPress={() => void acceptLevelUp()}
                    loading={upgrading}
                    style={{ marginTop: spacing.md }}
                  />
                </>
              )}
            </View>
          </View>
        ) : null}

        <View style={styles.actions}>
          <PrimaryButton title="Ana Sayfa" onPress={() => navigation.popToTop()} style={styles.actionBtn} />
          <PrimaryButton
            title="Yeni Test"
            variant="secondary"
            onPress={() => navigation.replace('Level', { level: result.level })}
            style={styles.actionBtn}
          />
        </View>

        <Text style={styles.sectionTitle}>Cevap İnceleme</Text>
        {result.review.map((r) => (
          <AnswerReviewItem
            key={r.questionId}
            index={r.orderIndex}
            topicName={r.topicName}
            questionText={r.questionText}
            options={r.options}
            selectedOption={r.selectedOption}
            correctOption={r.correctOption}
            explanation={r.turkishExplanation}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  hero: { backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.xl, alignItems: 'center', ...shadow },
  headline: { fontSize: 24, fontWeight: '800', color: colors.text },
  sub: { fontSize: 14, color: colors.muted, marginTop: spacing.xs },
  score: { fontSize: 48, fontWeight: '900', color: colors.primary, marginTop: spacing.lg },
  scoreLabel: { fontSize: 14, color: colors.muted },
  progressWrap: { alignSelf: 'stretch', marginTop: spacing.lg },
  rate: { textAlign: 'center', marginTop: spacing.xs, fontWeight: '700', color: colors.text },
  statsRow: { flexDirection: 'row', alignSelf: 'stretch', marginTop: spacing.lg },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 12, color: colors.muted },
  levelUp: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 2,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  levelUpBody: { flex: 1, marginLeft: spacing.md },
  levelUpTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  levelUpText: { fontSize: 14, color: colors.text, marginTop: spacing.xs, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  actionBtn: { flex: 1 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginTop: spacing.xl, marginBottom: spacing.md },
});
