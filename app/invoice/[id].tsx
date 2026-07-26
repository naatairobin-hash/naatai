import React, { useState } from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { StatusChip } from '@/components/ui/StatusChip';
import { useApp } from '@/store/AppProvider';
import { useMoney } from '@/hooks/useMoney';
import { buildInvoiceHtml, sharePdfHtml } from '@/lib/pdf';
import { colors, fonts, spacing } from '@/lib/theme';
import type { InvoiceStatus, Payment } from '@/types/models';

const STATUSES: InvoiceStatus[] = ['draft', 'sent', 'partially_paid', 'paid', 'overdue'];

export default function InvoiceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    state,
    isPro,
    setInvoiceStatus,
    markInvoicePaid,
    createStripePaymentLink,
  } = useApp();
  const money = useMoney();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const invoice = state.invoices.find((i) => i.id === id);
  const customer = state.customers.find((c) => c.id === invoice?.customer_id);
  const payments = state.payments.filter((p) => p.invoice_id === id);
  const biz = state.business!;

  if (!invoice) {
    return (
      <Screen>
        <Text>Invoice not found</Text>
      </Screen>
    );
  }

  const totals = money.totals(
    invoice.line_items,
    invoice.discount_amount,
    invoice.deposit_applied
  );

  const sharePdf = async () => {
    try {
      setBusy(true);
      const html = buildInvoiceHtml({ business: biz, invoice, customer, isPro });
      await sharePdfHtml(html, `${invoice.number}.pdf`);
      if (invoice.status === 'draft') await setInvoiceStatus(invoice.id, 'sent');
    } catch (e: any) {
      Alert.alert('PDF error', e.message);
    } finally {
      setBusy(false);
    }
  };

  const payLink = async () => {
    try {
      setBusy(true);
      const url = await createStripePaymentLink(invoice.id);
      Alert.alert('Payment link ready', url, [
        { text: 'Open', onPress: () => Linking.openURL(url) },
        { text: 'OK' },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setBusy(false);
    }
  };

  const manualPay = (method: Payment['method']) => {
    Alert.alert(`Mark paid via ${method}?`, money.format(totals.balanceDue), [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Mark paid',
        onPress: async () => {
          await markInvoicePaid(invoice.id, method);
        },
      },
    ]);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.number}>{invoice.number}</Text>
          {customer ? <Text style={styles.meta}>{customer.name}</Text> : null}
        </View>
        <StatusChip status={invoice.status} />
      </View>

      <Text style={styles.total}>Balance {money.format(totals.balanceDue)}</Text>
      <Text style={styles.meta}>
        Subtotal {money.format(totals.subtotal)} · Tax {money.format(totals.tax)}
        {invoice.deposit_applied
          ? ` · Deposit applied ${money.format(invoice.deposit_applied)}`
          : ''}
      </Text>

      {invoice.line_items.map((li) => (
        <View key={li.id} style={styles.li}>
          <Text style={styles.liDesc}>{li.description}</Text>
          <Text style={styles.meta}>
            {li.qty} × {money.format(li.unit_cost)}
          </Text>
        </View>
      ))}

      <Text style={styles.section}>Status</Text>
      <View style={styles.statusRow}>
        {STATUSES.map((s) => (
          <Button
            key={s}
            title={s.replace('_', ' ')}
            variant={invoice.status === s ? 'primary' : 'secondary'}
            onPress={() => setInvoiceStatus(invoice.id, s)}
            style={{ marginRight: 8, marginBottom: 8 }}
          />
        ))}
      </View>

      <Button title="Share PDF invoice" onPress={sharePdf} loading={busy} fullWidth />
      <Button
        title="Stripe payment link"
        variant="accent"
        onPress={payLink}
        loading={busy}
        fullWidth
        style={{ marginTop: spacing.md }}
      />
      {invoice.stripe_payment_url ? (
        <Button
          title="Open payment link"
          variant="secondary"
          onPress={() => Linking.openURL(invoice.stripe_payment_url!)}
          fullWidth
          style={{ marginTop: spacing.md }}
        />
      ) : null}

      <Text style={styles.section}>Mark paid manually</Text>
      <View style={styles.statusRow}>
        {(['cash', 'check', 'zelle', 'other'] as const).map((m) => (
          <Button
            key={m}
            title={m}
            variant="secondary"
            onPress={() => manualPay(m)}
            style={{ marginRight: 8, marginBottom: 8 }}
          />
        ))}
      </View>

      {payments.length > 0 ? (
        <>
          <Text style={styles.section}>Payments</Text>
          {payments.map((p) => (
            <Text key={p.id} style={styles.meta}>
              {money.format(p.amount)} · {p.method} · {new Date(p.paid_at).toLocaleDateString()}
            </Text>
          ))}
        </>
      ) : null}

      {invoice.job_id ? (
        <Button
          title="View job"
          variant="ghost"
          onPress={() => router.push(`/job/${invoice.job_id}`)}
          style={{ marginTop: spacing.lg }}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', gap: 12, marginBottom: spacing.md },
  number: { fontFamily: fonts.display, fontSize: 32, color: colors.ink },
  meta: { fontFamily: fonts.body, color: colors.inkMuted, marginTop: 4 },
  total: { fontFamily: fonts.bodyBold, fontSize: 26, color: colors.primary, marginBottom: spacing.sm },
  li: { marginTop: spacing.md, paddingBottom: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  liDesc: { fontFamily: fonts.bodySemi, fontSize: 16, color: colors.ink },
  section: { fontFamily: fonts.bodyBold, marginTop: spacing.lg, marginBottom: spacing.sm, color: colors.ink },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap' },
});
