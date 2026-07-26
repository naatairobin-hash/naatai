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

export default function InvoicesScreen() {
  const { state } = useApp();
  const router = useRouter();
  const money = useMoney();

  const sorted = useMemo(
    () => [...state.invoices].sort((a, b) => b.created_at.localeCompare(a.created_at)),
    [state.invoices]
  );

  const completedJobs = state.jobs.filter((j) => j.status === 'completed');

  return (
    <Screen>
      <Text style={styles.title}>Invoices</Text>
      <Button
        title="Sales report"
        variant="secondary"
        onPress={() => router.push('/reports')}
        fullWidth
        style={{ marginBottom: spacing.md }}
      />
      {completedJobs.length > 0 ? (
        <Button
          title={`Invoice latest completed job`}
          onPress={async () => {
            // navigate to that job — user creates invoice from job detail
            router.push(`/job/${completedJobs[0].id}`);
          }}
          fullWidth
          style={{ marginBottom: spacing.lg }}
        />
      ) : null}

      {sorted.length === 0 ? (
        <EmptyState
          title="No invoices yet"
          body="Finish a job, then create an invoice with one tap. Line items carry over from the estimate."
        />
      ) : (
        sorted.map((inv) => {
          const totals = money.totals(inv.line_items, inv.discount_amount, inv.deposit_applied);
          const customer = state.customers.find((c) => c.id === inv.customer_id);
          return (
            <ListRow
              key={inv.id}
              title={`${inv.number}`}
              subtitle={`${customer?.name || 'No customer'} · ${money.format(totals.balanceDue)}`}
              right={<StatusChip status={inv.status} />}
              onPress={() => router.push(`/invoice/${inv.id}`)}
            />
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.display, fontSize: 36, color: colors.ink, marginBottom: spacing.md },
});
