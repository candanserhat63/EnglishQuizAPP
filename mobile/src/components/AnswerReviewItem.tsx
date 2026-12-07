import { StyleSheet, Text, View } from 'react-native';

import type { OptionKey, QuizOption } from '../api/types';
import { colors, radius, shadow, spacing } from '../theme';

interface Props {
  index?: number;
  topicName: string;
  questionText: string;
  options: QuizOption[];
  selectedOption: OptionKey | null;
  correctOption: OptionKey;
  explanation: string;
  footer?: string;
}

/** Read-only question card: highlights the user's answer and the correct one, then shows the Turkish explanation. */
export default function AnswerReviewItem({
  index,
  topicName,
  questionText,
  options,
  selectedOption,
  correctOption,
  explanation,
  footer,
}: Props) {
  const isCorrect = selectedOption === correctOption;
  const status = selectedOption === null ? 'Boş bırakıldı' : isCorrect ? 'Doğru' : 'Yanlış';
  const statusColor = selectedOption === null ? colors.warning : isCorrect ? colors.success : colors.danger;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.topic}>
          {index !== undefined ? `${index + 1}. ` : ''}
          {topicName}
        </Text>
        <Text style={[styles.status, { color: statusColor }]}>{status}</Text>
      </View>
      <Text style={styles.question}>{questionText}</Text>

      {options.map((o) => {
        const isRight = o.key === correctOption;
        const isPickedWrong = o.key === selectedOption && !isRight;
        return (
          <View
            key={o.key}
            style={[
              styles.option,
              isRight && { backgroundColor: colors.successSoft, borderColor: colors.success },
              isPickedWrong && { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
            ]}
          >
            <Text style={styles.optionKey}>{o.key})</Text>
            <Text style={styles.optionText}>{o.text}</Text>
            {isRight ? <Text style={[styles.tag, { color: colors.success }]}>Doğru cevap</Text> : null}
            {isPickedWrong ? <Text style={[styles.tag, { color: colors.danger }]}>Senin cevabın</Text> : null}
          </View>
        );
      })}

      <View style={styles.explanation}>
        <Text style={styles.explanationTitle}>Açıklama</Text>
        <Text style={styles.explanationText}>{explanation}</Text>
      </View>
      {footer ? <Text style={styles.footer}>{footer}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  topic: { fontSize: 12, fontWeight: '700', color: colors.muted, flex: 1, marginRight: spacing.sm },
  status: { fontSize: 12, fontWeight: '800' },
  question: { fontSize: 16, fontWeight: '600', color: colors.text, marginBottom: spacing.md },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.xs,
  },
  optionKey: { fontWeight: '800', color: colors.text, marginRight: spacing.sm },
  optionText: { flex: 1, color: colors.text },
  tag: { fontSize: 11, fontWeight: '700', marginLeft: spacing.sm },
  explanation: {
    marginTop: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    padding: spacing.md,
  },
  explanationTitle: { fontSize: 12, fontWeight: '800', color: colors.primary, marginBottom: 2 },
  explanationText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  footer: { marginTop: spacing.sm, fontSize: 12, color: colors.muted },
});
