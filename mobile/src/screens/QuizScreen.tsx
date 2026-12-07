import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { quizApi } from '../api/services';
import type { OptionKey, StartQuizResponse, SubmitAnswerResponse } from '../api/types';
import PrimaryButton from '../components/PrimaryButton';
import ProgressBar from '../components/ProgressBar';
import QuizOptionCard, { OptionState } from '../components/QuizOptionCard';
import { LEVELS } from '../constants/levels';
import type { MainStackScreenProps } from '../navigation/types';
import { colors, radius, shadow, spacing } from '../theme';

const POSITION_LABELS = ['A', 'B', 'C', 'D'];

export default function QuizScreen({ navigation, route }: MainStackScreenProps<'Quiz'>) {
  const { level, topicId, questionCount, mistakesOnly } = route.params;
  const meta = LEVELS[level];

  const [quiz, setQuiz] = useState<StartQuizResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<OptionKey | null>(null);
  const [feedback, setFeedback] = useState<SubmitAnswerResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [correctSoFar, setCorrectSoFar] = useState(0);
  const leavingRef = useRef(false);

  const start = useCallback(async () => {
    setLoadError(null);
    setQuiz(null);
    try {
      const res = await quizApi.start({ level, topicId: topicId ?? null, questionCount, mistakesOnly: !!mistakesOnly });
      setQuiz(res);
      setIndex(0);
      setSelected(null);
      setFeedback(null);
      setCorrectSoFar(0);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Test başlatılamadı.');
    }
  }, [level, topicId, questionCount, mistakesOnly]);

  useEffect(() => {
    void start();
  }, [start]);

  // Ask before leaving an unfinished quiz.
  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (!quiz || leavingRef.current) return;
      e.preventDefault();
      Alert.alert('Testten çık', 'Test yarıda kalacak ve puan kazanılmayacak. Çıkmak istiyor musun?', [
        { text: 'Devam et', style: 'cancel' },
        {
          text: 'Çık',
          style: 'destructive',
          onPress: () => {
            leavingRef.current = true;
            navigation.dispatch(e.data.action);
          },
        },
      ]);
    });
    return unsubscribe;
  }, [navigation, quiz]);

  if (loadError) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]} edges={['left', 'right', 'bottom']}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.danger} />
        <Text style={styles.errorText}>{loadError}</Text>
        <PrimaryButton title="Tekrar dene" onPress={() => void start()} style={styles.fullWidth} />
        <PrimaryButton title="Geri dön" variant="secondary" onPress={() => navigation.goBack()} style={styles.fullWidth} />
      </SafeAreaView>
    );
  }

  if (!quiz) {
    return (
      <View style={[styles.safe, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Sorular hazırlanıyor...</Text>
      </View>
    );
  }

  const total = quiz.questions.length;
  const question = quiz.questions[index];
  const isLast = index === total - 1;

  const choose = async (key: OptionKey) => {
    if (feedback || submitting) return;
    setSelected(key);
    setSubmitting(true);
    try {
      const res = await quizApi.submitAnswer(quiz.attemptId, { questionId: question.id, selectedOption: key });
      setFeedback(res);
      if (res.isCorrect) setCorrectSoFar((c) => c + 1);
    } catch (e) {
      setSelected(null);
      Alert.alert('Cevap gönderilemedi', e instanceof Error ? e.message : 'Lütfen tekrar deneyin.');
    } finally {
      setSubmitting(false);
    }
  };

  const finish = async () => {
    setFinishing(true);
    try {
      const result = await quizApi.finish(quiz.attemptId);
      leavingRef.current = true;
      navigation.replace('Result', { result });
    } catch (e) {
      setFinishing(false);
      Alert.alert('Test bitirilemedi', e instanceof Error ? e.message : 'Lütfen tekrar deneyin.');
    }
  };

  const next = () => {
    if (isLast) {
      void finish();
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setFeedback(null);
  };

  const optionState = (key: OptionKey): OptionState => {
    if (!feedback) return selected === key ? 'selected' : 'idle';
    if (key === feedback.correctOption) return 'correct';
    if (key === feedback.selectedOption) return 'wrong';
    return 'dimmed';
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <View style={styles.topBar}>
        <View style={styles.topRow}>
          <Text style={styles.counter}>
            Soru {index + 1} / {total}
          </Text>
          <Text style={[styles.levelTag, { color: meta.color }]}>
            {quiz.isReviewMode ? 'Tekrar Modu • ' : ''}
            {meta.name} • +{quiz.pointsPerQuestion} puan
          </Text>
        </View>
        <ProgressBar progress={(index + (feedback ? 1 : 0)) / total} color={meta.color} />
        <Text style={styles.liveScore}>Doğru: {correctSoFar}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.questionCard}>
          <Text style={styles.topic}>{question.topicName}</Text>
          <Text style={styles.questionText}>{question.questionText}</Text>
        </View>

        {question.options.map((opt, i) => (
          <QuizOptionCard
            key={opt.key}
            label={POSITION_LABELS[i]}
            text={opt.text}
            state={optionState(opt.key)}
            disabled={!!feedback || submitting}
            onPress={() => void choose(opt.key)}
          />
        ))}

        {submitting ? <ActivityIndicator color={colors.primary} /> : null}

        {feedback ? (
          <View style={[styles.feedback, { backgroundColor: feedback.isCorrect ? colors.successSoft : colors.dangerSoft }]}>
            <View style={styles.feedbackHeader}>
              <Ionicons
                name={feedback.isCorrect ? 'checkmark-circle' : 'close-circle'}
                size={24}
                color={feedback.isCorrect ? colors.success : colors.danger}
              />
              <Text style={[styles.feedbackTitle, { color: feedback.isCorrect ? colors.success : colors.danger }]}>
                {feedback.isCorrect ? 'Doğru!' : `Yanlış. Doğru cevap: ${feedback.correctOptionText}`}
              </Text>
            </View>
            <Text style={styles.feedbackText}>{feedback.turkishExplanation}</Text>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        {feedback ? (
          <PrimaryButton title={isLast ? 'Testi Bitir' : 'Sonraki Soru'} onPress={next} loading={finishing} />
        ) : (
          <PrimaryButton
            title={isLast ? 'Boş bırak ve bitir' : 'Boş bırak'}
            variant="secondary"
            onPress={next}
            disabled={submitting}
            loading={finishing}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  fullWidth: { alignSelf: 'stretch', marginTop: spacing.md },
  loadingText: { marginTop: spacing.md, color: colors.muted },
  errorText: { color: colors.text, textAlign: 'center', marginVertical: spacing.lg, fontSize: 15 },
  topBar: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  counter: { fontSize: 15, fontWeight: '800', color: colors.text },
  levelTag: { fontSize: 13, fontWeight: '700' },
  liveScore: { fontSize: 12, color: colors.muted, marginTop: spacing.xs, textAlign: 'right' },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  questionCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    ...shadow,
  },
  topic: { fontSize: 12, fontWeight: '700', color: colors.primary, marginBottom: spacing.sm, textTransform: 'uppercase' },
  questionText: { fontSize: 20, fontWeight: '700', color: colors.text, lineHeight: 28 },
  feedback: { borderRadius: radius.md, padding: spacing.lg, marginTop: spacing.sm },
  feedbackHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  feedbackTitle: { flex: 1, marginLeft: spacing.sm, fontSize: 16, fontWeight: '800' },
  feedbackText: { fontSize: 15, color: colors.text, lineHeight: 22 },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
});
