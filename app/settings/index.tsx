import React from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Screen } from '@/components/ui/Screen';
import { ListRow } from '@/components/ui/ListRow';
import { useApp } from '@/store/AppProvider';
import { colors, fonts, spacing } from '@/lib/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const { state, isPro, signOut, loadDemo } = useApp();

  const exportCsv = () => {
    const header = 'type,number,title,status,customer\n';
    const est = state.estimates
      .map((e) => `estimate,${e.number},"${e.title}",${e.status},${e.customer_id || ''}`)
      .join('\n');
    const inv = state.invoices
      .map((i) => `invoice,${i.number},"",${i.status},${i.customer_id || ''}`)
      .join('\n');
    const csv = header + est + '\n' + inv;
    Alert.alert('CSV export', `Exported ${state.estimates.length} estimates and ${state.invoices.length} invoices.\n\n${csv.slice(0, 400)}…`);
  };

  return (
    <Screen>
      <Text style={styles.title}>Settings</Text>
      <ListRow title="Business profile" onPress={() => router.push('/settings/business')} />
      <ListRow
        title="Subscription"
        subtitle={isPro ? 'Pro' : 'Free'}
        onPress={() => router.push('/paywall')}
      />
      <ListRow title="Export data (CSV)" onPress={exportCsv} />
      <ListRow
        title="Reload demo data"
        subtitle="Replaces local data with Torres Plumbing sample"
        onPress={() =>
          Alert.alert('Load demo?', 'This replaces current local data.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Load', onPress: () => loadDemo() },
          ])
        }
      />
      <ListRow
        title="Delete account / wipe data"
        onPress={() =>
          Alert.alert('Wipe all local data?', 'This signs you out and clears JobForge storage.', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Wipe',
              style: 'destructive',
              onPress: async () => {
                await AsyncStorage.removeItem('jobforge_v1_state');
                await signOut();
                router.replace('/(auth)/login');
              },
            },
          ])
        }
      />
      <Text style={styles.hint}>
        Notifications: job reminders & payment alerts require Expo push + device permissions (wired in
        production build).
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.display, fontSize: 34, color: colors.ink, marginBottom: spacing.lg },
  hint: {
    marginTop: spacing.xl,
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.inkSoft,
    lineHeight: 18,
  },
});
