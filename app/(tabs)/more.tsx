import React from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { ListRow } from '@/components/ui/ListRow';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/store/AppProvider';
import { colors, fonts, spacing } from '@/lib/theme';

export default function MoreScreen() {
  const router = useRouter();
  const { state, signOut, isPro } = useApp();

  const openEstimates = state.estimates;

  return (
    <Screen>
      <Text style={styles.title}>More</Text>
      <ListRow
        title="Estimates"
        subtitle={`${openEstimates.length} total`}
        onPress={() => router.push('/estimates')}
      />
      <ListRow title="Templates" subtitle="Water heater, AC tune-up…" onPress={() => router.push('/templates')} />
      <ListRow title="Business profile" onPress={() => router.push('/settings/business')} />
      <ListRow title="Settings" onPress={() => router.push('/settings')} />
      <ListRow
        title="Subscription"
        subtitle={isPro ? 'Pro · $39/mo' : 'Free · 5 jobs/month'}
        onPress={() => router.push('/paywall')}
      />
      <ListRow title="Sales report" onPress={() => router.push('/reports')} />
      <ListRow title="Activity feed" onPress={() => router.push('/activity')} />

      <Button
        title="Sign out"
        variant="secondary"
        fullWidth
        style={{ marginTop: spacing.xl }}
        onPress={() => {
          Alert.alert('Sign out?', 'Your local data stays on this device.', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Sign out',
              style: 'destructive',
              onPress: async () => {
                await signOut();
                router.replace('/(auth)/login');
              },
            },
          ]);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.display, fontSize: 36, color: colors.ink, marginBottom: spacing.md },
});
