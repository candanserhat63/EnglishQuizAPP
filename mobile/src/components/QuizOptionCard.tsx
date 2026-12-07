import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '../theme';

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong' | 'dimmed';

interface Props {
  label: string;
  text: string;
  state: OptionState;
  disabled?: boolean;
  onPress?: () => void;
}

const palette: Record<OptionState, { border: string; bg: string; badgeBg: string; badgeFg: string }> = {
  idle: { border: colors.border, bg: colors.card, badgeBg: colors.primarySoft, badgeFg: colors.primary },
  selected: { border: colors.primary, bg: colors.primarySoft, badgeBg: colors.primary, badgeFg: '#FFFFFF' },
  correct: { border: colors.success, bg: colors.successSoft, badgeBg: colors.success, badgeFg: '#FFFFFF' },
  wrong: { border: colors.danger, bg: colors.dangerSoft, badgeBg: colors.danger, badgeFg: '#FFFFFF' },
  dimmed: { border: colors.border, bg: colors.card, badgeBg: colors.border, badgeFg: colors.muted },
};

export default function QuizOptionCard({ label, text, state, disabled, onPress }: Props) {
  const p = palette[state];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, selected: state === 'selected' }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { borderColor: p.border, backgroundColor: p.bg },
        pressed && !disabled && styles.pressed,
      ]}
    >
      <View style={[styles.badge, { backgroundColor: p.badgeBg }]}>
        <Text style={[styles.badgeText, { color: p.badgeFg }]}>{label}</Text>
      </View>
      <Text style={[styles.text, state === 'dimmed' && { color: colors.muted }]}>{text}</Text>
      {state === 'correct' ? <Ionicons name="checkmark-circle" size={22} color={colors.success} /> : null}
      {state === 'wrong' ? <Ionicons name="close-circle" size={22} color={colors.danger} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    minHeight: 58,
  },
  pressed: { opacity: 0.85 },
  badge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  badgeText: { fontSize: 15, fontWeight: '800' },
  text: { flex: 1, fontSize: 16, color: colors.text, fontWeight: '500' },
});
