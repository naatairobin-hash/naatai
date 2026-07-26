import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/store/AppProvider';
import { colors, fonts, spacing } from '@/lib/theme';

export default function SignupScreen() {
  const { signUp } = useApp();
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSignup = async () => {
    try {
      setLoading(true);
      await signUp(email.trim(), password, fullName.trim());
      router.replace('/(auth)/onboarding');
    } catch (e: any) {
      Alert.alert('Signup failed', e.message || 'Try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Text style={styles.brand}>JobForge</Text>
      <Text style={styles.title}>Create your account</Text>
      <Text style={styles.sub}>Email/password now. Apple & Google sign-in when Supabase OAuth is configured.</Text>
      <TextField label="Full name" value={fullName} onChangeText={setFullName} placeholder="Mike Torres" />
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
        placeholder="At least 4 characters"
      />
      <Button title="Create account" onPress={onSignup} loading={loading} fullWidth />
      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account?</Text>
        <Link href="/(auth)/login" asChild>
          <Pressable>
            <Text style={styles.link}>Log in</Text>
          </Pressable>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: {
    fontFamily: fonts.display,
    fontSize: 36,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  title: {
    fontFamily: fonts.bodyBold,
    fontSize: 22,
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  sub: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.inkMuted,
    marginBottom: spacing.xl,
    lineHeight: 22,
  },
  footer: { flexDirection: 'row', gap: 8, marginTop: spacing.xl },
  footerText: { fontFamily: fonts.body, color: colors.inkMuted },
  link: { fontFamily: fonts.bodySemi, color: colors.primary },
});
