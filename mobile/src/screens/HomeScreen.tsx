import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Header from '../components/Header';
import LevelCard from '../components/LevelCard';
import { LEVEL_LIST, LEVELS } from '../constants/levels';
import { useAuth } from '../context/AuthContext';
import type { MainTabScreenProps } from '../navigation/types';
import { colors, radius, shadow, spacing } from '../theme';

export default function HomeScreen({ navigation }: MainTabScreenProps<'Home'>) {
  const { user, refreshUser, signOut } = useAuth();

  // Refresh total score / level whenever the user comes back to this tab (e.g. after a quiz).
  useFocusEffect(
    useCallback(() => {
      void refreshUser();
    }, [refreshUser]),
  );

  const confirmLogout = () =>
    Alert.alert('Çıkış yap', 'Oturumunu kapatmak istediğine emin misin?', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Çıkış yap', style: 'destructive', onPress: () => void signOut() },
    ]);

  const preferred = user ? LEVELS[user.preferredLevel] : LEVELS[1];

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Header
          title={`Merhaba, ${user?.username ?? ''}`}
          subtitle="Bugün hangi seviyede pratik yapalım?"
          right={
            <Pressable onPress={confirmLogout} hitSlop={12} accessibilityLabel="Çıkış yap">
              <Ionicons name="log-out-outline" size={26} color={colors.muted} />
            </Pressable>
          }
        />

        <View style={styles.scoreCard}>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>Toplam Puan</Text>
            <Text style={styles.scoreValue}>{user?.totalScore ?? 0}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>Seviyen</Text>
            <Text style={styles.scoreValue}>{preferred.name}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Seviye Seç</Text>
        {LEVEL_LIST.map((meta) => (
          <LevelCard
            key={meta.level}
            meta={meta}
            recommended={user?.preferredLevel === meta.level}
            onPress={() => navigation.navigate('Level', { level: meta.level })}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  scoreCard: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
    ...shadow,
  },
  scoreItem: { flex: 1, alignItems: 'center' },
  scoreLabel: { color: '#C7D2FE', fontSize: 13, fontWeight: '600' },
  scoreValue: { color: '#FFFFFF', fontSize: 26, fontWeight: '800', marginTop: spacing.xs },
  divider: { width: 1, backgroundColor: 'rgba(255,255,255,0.25)' },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
});
