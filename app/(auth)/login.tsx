import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/store/AppProvider';
import { colors, fonts, spacing } from '@/lib/theme';

export default function LoginScreen() {
  const { signIn, loadDemo } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onLogin = async () => {
    try {
      setLoading(true);
      await signIn(email.trim(), password);
      router.replace('/(auth)/onboarding');
    } catch (e: any) {
      Alert.alert('Login failed', e.message || 'Try again');
    } finally {
      setLoading(false);
    }
  };

  const onDemo = async () => {
    try {
      setLoading(true);
      await loadDemo();
      router.replace('/(tabs)');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.hero}>
        <View style={styles.heroWash} />
        <Text style={styles.brand}>JobForge</Text>
        <Text style={styles.tagline}>Estimate. Schedule. Invoice.</Text>
        <Text style={styles.sub}>
          Built for solo plumbers, HVAC techs, and electricians — phone-first, on-site ready.
        </Text>
      </View>
      <Screen style={{ backgroundColor: colors.bg }} contentStyle={{ paddingTop: spacing.xl }}>
        <TextField
          label="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          placeholder="you@business.com"
        />
        <TextField
          label="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
        />
        <Button title="Log in" onPress={onLogin} loading={loading} fullWidth />
        <Button
          title="Try demo (Torres Plumbing)"
          onPress={onDemo}
          variant="accent"
          style={{ marginTop: spacing.md }}
          fullWidth
          loading={loading}
        />
        <View style={styles.footer}>
          <Text style={styles.footerText}>New here?</Text>
          <Link href="/(auth)/signup" asChild>
            <Pressable>
              <Text style={styles.link}>Create account</Text>
            </Pressable>
          </Link>
        </View>
        <Text style={styles.hint}>
          Demo mode stores data on this device. Connect Supabase + Stripe via .env for production.
        </Text>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.primary,
    paddingTop: 64,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    overflow: 'hidden',
  },
  heroWash: {
    position: 'absolute',
    right: -40,
    top: -20,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(217,119,6,0.22)',
  },
  brand: {
    fontFamily: fonts.display,
    fontSize: 48,
    color: '#fff',
    letterSpacing: 0.5,
  },
  tagline: {
    marginTop: 4,
    fontFamily: fonts.bodySemi,
    fontSize: 18,
    color: colors.accentSoft,
  },
  sub: {
    marginTop: spacing.md,
    fontFamily: fonts.body,
    fontSize: 15,
    color: 'rgba(255,255,255,0.82)',
    lineHeight: 22,
    maxWidth: 340,
  },
  footer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: spacing.xl,
    alignItems: 'center',
  },
  footerText: { fontFamily: fonts.body, color: colors.inkMuted, fontSize: 15 },
  link: { fontFamily: fonts.bodySemi, color: colors.primary, fontSize: 15 },
  hint: {
    marginTop: spacing.xl,
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.inkSoft,
    lineHeight: 18,
  },
});
