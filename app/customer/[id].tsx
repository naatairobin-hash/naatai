import React from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { ListRow } from '@/components/ui/ListRow';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatusChip } from '@/components/ui/StatusChip';
import { useApp } from '@/store/AppProvider';
import { useMoney } from '@/hooks/useMoney';
import { colors, fonts, spacing } from '@/lib/theme';

export default function CustomerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, deleteCustomer } = useApp();
  const router = useRouter();
  const money = useMoney();
  const customer = state.customers.find((c) => c.id === id);

  if (!customer) {
    return (
      <Screen>
        <Text style={styles.missing}>Customer not found</Text>
      </Screen>
    );
  }

  const estimates = state.estimates.filter((e) => e.customer_id === id);
  const jobs = state.jobs.filter((j) => j.customer_id === id);
  const invoices = state.invoices.filter((i) => i.customer_id === id);
  const payments = state.payments.filter((p) => p.customer_id === id);

  return (
    <Screen>
      <Text style={styles.name}>{customer.name}</Text>
      {customer.address ? <Text style={styles.meta}>{customer.address}</Text> : null}
      {customer.notes ? <Text style={styles.notes}>{customer.notes}</Text> : null}

      <View style={styles.actions}>
        <Button
          title="Call"
          variant="secondary"
          style={{ flex: 1 }}
          disabled={!customer.phone}
          onPress={() => customer.phone && Linking.openURL(`tel:${customer.phone}`)}
        />
        <Button
          title="SMS"
          variant="secondary"
          style={{ flex: 1 }}
          disabled={!customer.phone}
          onPress={() => customer.phone && Linking.openURL(`sms:${customer.phone}`)}
        />
        <Button
          title="Email"
          variant="secondary"
          style={{ flex: 1 }}
          disabled={!customer.email}
          onPress={() => customer.email && Linking.openURL(`mailto:${customer.email}`)}
        />
      </View>

      <Button title="New estimate" onPress={() => router.push(`/estimate/new?customerId=${id}`)} fullWidth />
      <Button
        title="Edit"
        variant="secondary"
        onPress={() => router.push(`/customer/edit/${id}`)}
        fullWidth
        style={{ marginTop: spacing.md }}
      />

      <SectionHeader title="Estimates" />
      {estimates.length === 0 ? (
        <Text style={styles.empty}>No estimates</Text>
      ) : (
        estimates.map((e) => (
          <ListRow
            key={e.id}
            title={e.number}
            subtitle={e.title}
            right={<StatusChip status={e.status} />}
            onPress={() => router.push(`/estimate/${e.id}`)}
          />
        ))
      )}

      <SectionHeader title="Jobs" />
      {jobs.length === 0 ? (
        <Text style={styles.empty}>No jobs</Text>
      ) : (
        jobs.map((j) => (
          <ListRow
            key={j.id}
            title={j.title}
            right={<StatusChip status={j.status} />}
            onPress={() => router.push(`/job/${j.id}`)}
          />
        ))
      )}

      <SectionHeader title="Invoices & payments" />
      {invoices.map((inv) => {
        const t = money.totals(inv.line_items, inv.discount_amount, inv.deposit_applied);
        return (
          <ListRow
            key={inv.id}
            title={inv.number}
            subtitle={money.format(t.balanceDue)}
            right={<StatusChip status={inv.status} />}
            onPress={() => router.push(`/invoice/${inv.id}`)}
          />
        );
      })}
      {payments.map((p) => (
        <ListRow
          key={p.id}
          title={`Payment · ${p.method}`}
          subtitle={money.format(p.amount)}
          meta={new Date(p.paid_at).toLocaleDateString()}
        />
      ))}

      <Button
        title="Delete customer"
        variant="danger"
        fullWidth
        style={{ marginTop: spacing.xl }}
        onPress={() =>
          Alert.alert('Delete customer?', 'This cannot be undone.', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: async () => {
                await deleteCustomer(id!);
                router.back();
              },
            },
          ])
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: { fontFamily: fonts.display, fontSize: 34, color: colors.ink },
  meta: { fontFamily: fonts.body, color: colors.inkMuted, marginTop: 6, marginBottom: spacing.sm },
  notes: { fontFamily: fonts.body, color: colors.ink, marginBottom: spacing.lg, lineHeight: 22 },
  actions: { flexDirection: 'row', gap: 8, marginBottom: spacing.lg },
  empty: { fontFamily: fonts.body, color: colors.inkSoft, marginBottom: spacing.md },
  missing: { fontFamily: fonts.body, color: colors.inkMuted },
});
