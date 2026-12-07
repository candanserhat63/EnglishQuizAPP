import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PrimaryButton from '../components/PrimaryButton';
import TextField from '../components/TextField';
import { useAuth } from '../context/AuthContext';
import type { AuthScreenProps } from '../navigation/types';
import { colors, spacing } from '../theme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9_.]{3,32}$/;

export default function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  const { signUp } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordAgain, setPasswordAgain] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validate = (): string | null => {
    if (!USERNAME_RE.test(username.trim())) return 'Kullanıcı adı 3-32 karakter olmalı; yalnızca harf, rakam, _ ve . içerebilir.';
    if (!EMAIL_RE.test(email.trim())) return 'Geçerli bir e-posta adresi girin.';
    if (password.length < 6) return 'Şifre en az 6 karakter olmalıdır.';
    if (password !== passwordAgain) return 'Şifreler eşleşmiyor.';
    return null;
  };

  const onSubmit = async () => {
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await signUp(username.trim(), email.trim(), password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Kayıt olunamadı.');
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Hesap oluştur</Text>
          <Text style={styles.subtitle}>Başlangıç seviyesinden başlayıp ilerlemeni takip et.</Text>

          <TextField
            label="Kullanıcı adı"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="kullanici_adi"
          />
          <TextField
            label="E-posta"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            placeholder="ornek@mail.com"
          />
          <TextField
            label="Şifre"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textContentType="newPassword"
            placeholder="En az 6 karakter"
          />
          <TextField
            label="Şifre (tekrar)"
            value={passwordAgain}
            onChangeText={setPasswordAgain}
            secureTextEntry
            textContentType="newPassword"
            onSubmitEditing={onSubmit}
            returnKeyType="go"
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <PrimaryButton title="Kayıt Ol" onPress={onSubmit} loading={loading} />

          <Pressable onPress={() => navigation.goBack()} style={styles.link}>
            <Text style={styles.linkText}>
              Zaten hesabın var mı? <Text style={styles.linkStrong}>Giriş yap</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 15, color: colors.muted, marginTop: spacing.xs, marginBottom: spacing.xl },
  error: { color: colors.danger, marginBottom: spacing.md, fontWeight: '600' },
  link: { marginTop: spacing.xl, alignItems: 'center' },
  linkText: { color: colors.muted, fontSize: 15 },
  linkStrong: { color: colors.primary, fontWeight: '700' },
});
