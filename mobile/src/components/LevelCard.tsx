import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { LevelMeta } from '../constants/levels';
import { colors, radius, shadow, spacing } from '../theme';

interface Props {
  meta: LevelMeta;
  recommended?: boolean;
  onPress: () => void;
}

export default function LevelCard({ meta, recommended, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, recommended && { borderColor: meta.color }, pressed && styles.pressed]}
    >
      <View style={[styles.iconWrap, { backgroundColor: meta.softColor }]}>
        <Ionicons name={meta.icon} size={26} color={meta.color} />
      </View>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>
            Seviye {meta.level}: {meta.name}
          </Text>
          {recommended ? (
            <View style={[styles.badge, { backgroundColor: meta.softColor }]}>
              <Text style={[styles.badgeText, { color: meta.color }]}>Seviyen</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.english}>{meta.english}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {meta.description}
        </Text>
        <Text style={[styles.meta, { color: meta.color }]}>
          {meta.questionCount} soru • Doğru cevap {meta.points} puan
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 2,
    borderColor: 'transparent',
    ...shadow,
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  body: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  title: { fontSize: 17, fontWeight: '700', color: colors.text, marginRight: spacing.sm },
  badge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.pill },
  badgeText: { fontSize: 12, fontWeight: '700' },
  english: { fontSize: 13, color: colors.muted, marginTop: 2 },
  description: { fontSize: 13, color: colors.text, marginTop: spacing.xs, lineHeight: 18 },
  meta: { fontSize: 12, fontWeight: '700', marginTop: spacing.sm },
});
