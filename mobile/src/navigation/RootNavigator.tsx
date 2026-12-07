import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PrimaryButton from '../components/PrimaryButton';
import { API_BASE_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import { colors, spacing } from '../theme';
import AuthStack from './AuthStack';
import MainAppStack from './MainAppStack';

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.background, primary: colors.primary },
};

export default function RootNavigator() {
  const { status, retryBootstrap, signOut } = useAuth();

  if (status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (status === 'offline') {
    return (
      <SafeAreaView style={[styles.center, { padding: spacing.xl }]}>
        <Text style={styles.title}>Sunucuya bağlanılamadı</Text>
        <Text style={styles.text}>API adresi: {API_BASE_URL}</Text>
        <Text style={styles.text}>.NET API'nin çalıştığından ve aynı ağda olduğunuzdan emin olun.</Text>
        <PrimaryButton title="Tekrar dene" onPress={() => void retryBootstrap()} style={styles.button} />
        <PrimaryButton title="Çıkış yap" variant="secondary" onPress={() => void signOut()} style={styles.button} />
      </SafeAreaView>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {status === 'signedIn' ? <MainAppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  title: { fontSize: 20, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
  text: { fontSize: 14, color: colors.muted, textAlign: 'center', marginBottom: spacing.xs },
  button: { alignSelf: 'stretch', marginTop: spacing.md },
});
