import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { startOfWeek, startOfMonth, parseISO, isAfter } from 'date-fns';
import { Screen } from '@/components/ui/Screen';
import { useApp } from '@/store/AppProvider';
import { useMoney } from '@/hooks/useMoney';
import { colors, fonts, radii, spacing } from '@/lib/theme';

export default function ReportsScreen() {
  const { state } = useApp();
  const money = useMoney();

  const stats = useMemo(() => {
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 0 });
    const monthStart = startOfMonth(new Date());
    let week = 0;
    let month = 0;
    for (const p of state.payments) {
      const d = parseISO(p.paid_at);
      if (isAfter(d, weekStart) || d.getTime() === weekStart.getTime()) week += p.amount;
      if (isAfter(d, monthStart) || d.getTime() === monthStart.getTime()) month += p.amount;
    }
    const outstanding = state.invoices
      .filter((i) => i.status !== 'paid' && i.status !== 'draft')
      .reduce((sum, inv) => {
        const t = money.totals(inv.line_items, inv.discount_amount, inv.deposit_applied);
        return sum + t.balanceDue;
      }, 0);
    return { week, month, outstanding, paymentCount: state.payments.length };
  }, [state.invoices, state.payments, money]);

  return (
    <Screen>
      <Text style={styles.title}>Sales report</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Paid this week</Text>
        <Text style={styles.value}>{money.format(stats.week)}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Paid this month</Text>
        <Text style={styles.value}>{money.format(stats.month)}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Outstanding (sent/overdue)</Text>
        <Text style={styles.value}>{money.format(stats.outstanding)}</Text>
      </View>
      <Text style={styles.meta}>{stats.paymentCount} payments recorded</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.display, fontSize: 34, color: colors.ink, marginBottom: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    marginBottom: spacing.md,
  },
  label: { fontFamily: fonts.bodyMed, color: colors.inkMuted, marginBottom: 6 },
  value: { fontFamily: fonts.display, fontSize: 36, color: colors.primary },
  meta: { fontFamily: fonts.body, color: colors.inkSoft, marginTop: spacing.md },
});
