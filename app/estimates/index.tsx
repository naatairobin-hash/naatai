import React, { useMemo } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { ListRow } from '@/components/ui/ListRow';
import { StatusChip } from '@/components/ui/StatusChip';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/store/AppProvider';
import { useMoney } from '@/hooks/useMoney';
import { colors, fonts, spacing } from '@/lib/theme';

export default function EstimatesListScreen() {
  const { state } = useApp();
  const router = useRouter();
  const money = useMoney();
  const sorted = useMemo(
    () => [...state.estimates].sort((a, b) => b.updated_at.localeCompare(a.updated_at)),
    [state.estimates]
  );

  return (
    <Screen>
      <Text style={styles.title}>Estimates</Text>
      <Button title="New estimate" onPress={() => router.push('/estimate/new')} fullWidth style={{ marginBottom: spacing.lg }} />
      {sorted.length === 0 ? (
        <EmptyState
          title="No estimates"
          body="Create one on-site with line items and photos in under 3 minutes."
          actionLabel="New estimate"
          onAction={() => router.push('/estimate/new')}
        />
      ) : (
        sorted.map((e) => {
          const totals = money.totals(e.line_items);
          const customer = state.customers.find((c) => c.id === e.customer_id);
          return (
            <ListRow
              key={e.id}
              title={`${e.number} · ${e.title}`}
              subtitle={`${customer?.name || 'No customer'} · ${money.format(totals.total)}`}
              right={<StatusChip status={e.status} />}
              onPress={() => router.push(`/estimate/${e.id}`)}
            />
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.display, fontSize: 34, color: colors.ink, marginBottom: spacing.md },
});
