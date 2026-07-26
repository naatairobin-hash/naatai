import React, { useState } from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { StatusChip } from '@/components/ui/StatusChip';
import { useApp } from '@/store/AppProvider';
import { useMoney } from '@/hooks/useMoney';
import { buildEstimateHtml, sharePdfHtml } from '@/lib/pdf';
import { colors, fonts, spacing } from '@/lib/theme';
import type { EstimateStatus } from '@/types/models';

const STATUSES: EstimateStatus[] = ['draft', 'sent', 'accepted', 'declined', 'expired'];

export default function EstimateDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    state,
    isPro,
    setEstimateStatus,
    duplicateEstimate,
    convertEstimateToJob,
    createInvoiceFromEstimate,
    deleteEstimate,
    canCreateJob,
  } = useApp();
  const router = useRouter();
  const money = useMoney();
  const [busy, setBusy] = useState(false);

  const estimate = state.estimates.find((e) => e.id === id);
  const customer = state.customers.find((c) => c.id === estimate?.customer_id);
  const biz = state.business!;

  if (!estimate) {
    return (
      <Screen>
        <Text>Estimate not found</Text>
      </Screen>
    );
  }

  const totals = money.totals(estimate.line_items);

  const sharePdf = async () => {
    try {
      setBusy(true);
      const html = buildEstimateHtml({
        business: biz,
        estimate,
        customer,
        isPro,
      });
      await sharePdfHtml(html, `${estimate.number}.pdf`);
      if (estimate.status === 'draft') await setEstimateStatus(estimate.id, 'sent');
    } catch (e: any) {
      Alert.alert('PDF error', e.message || 'Could not share PDF');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.number}>{estimate.number}</Text>
          <Text style={styles.title}>{estimate.title}</Text>
          {customer ? <Text style={styles.meta}>{customer.name}</Text> : null}
        </View>
        <StatusChip status={estimate.status} />
      </View>

      <Text style={styles.total}>{money.format(totals.total)}</Text>
      {!isPro ? <Text style={styles.wm}>Free plan PDFs include a watermark</Text> : null}

      {estimate.line_items.map((li) => (
        <View key={li.id} style={styles.li}>
          <Text style={styles.liDesc}>{li.description}</Text>
          <Text style={styles.liMeta}>
            {li.qty} × {money.format(li.unit_cost)} · {li.type}
          </Text>
        </View>
      ))}

      {estimate.photo_urls.length > 0 ? (
        <View style={styles.photos}>
          {estimate.photo_urls.map((uri) => (
            <Image key={uri} source={{ uri }} style={styles.photo} />
          ))}
        </View>
      ) : null}

      <Text style={styles.section}>Status</Text>
      <View style={styles.statusRow}>
        {STATUSES.map((s) => (
          <Button
            key={s}
            title={s}
            variant={estimate.status === s ? 'primary' : 'secondary'}
            onPress={() => setEstimateStatus(estimate.id, s)}
            style={{ marginBottom: 8, marginRight: 8 }}
          />
        ))}
      </View>

      <Button title="Share PDF" onPress={sharePdf} loading={busy} fullWidth />
      <Button
        title="Edit"
        variant="secondary"
        onPress={() => router.push(`/estimate/edit/${estimate.id}`)}
        fullWidth
        style={{ marginTop: spacing.md }}
      />
      <Button
        title="Duplicate"
        variant="secondary"
        onPress={async () => {
          const copy = await duplicateEstimate(estimate.id);
          router.replace(`/estimate/${copy.id}`);
        }}
        fullWidth
        style={{ marginTop: spacing.md }}
      />
      <Button
        title="Convert to job"
        variant="accent"
        onPress={async () => {
          if (!canCreateJob) {
            router.push('/paywall');
            return;
          }
          try {
            setBusy(true);
            const job = await convertEstimateToJob(estimate.id);
            router.replace(`/job/${job.id}`);
          } catch (e: any) {
            if (e.message === 'FREE_LIMIT') router.push('/paywall');
            else Alert.alert('Error', e.message);
          } finally {
            setBusy(false);
          }
        }}
        fullWidth
        style={{ marginTop: spacing.md }}
      />
      <Button
        title="Create invoice"
        variant="secondary"
        onPress={async () => {
          const inv = await createInvoiceFromEstimate(estimate.id);
          router.push(`/invoice/${inv.id}`);
        }}
        fullWidth
        style={{ marginTop: spacing.md }}
      />
      <Button
        title="Delete"
        variant="danger"
        fullWidth
        style={{ marginTop: spacing.xl }}
        onPress={() =>
          Alert.alert('Delete estimate?', undefined, [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: async () => {
                await deleteEstimate(estimate.id);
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
  header: { flexDirection: 'row', gap: 12, marginBottom: spacing.md },
  number: { fontFamily: fonts.bodySemi, color: colors.inkMuted, fontSize: 14 },
  title: { fontFamily: fonts.display, fontSize: 30, color: colors.ink },
  meta: { fontFamily: fonts.body, color: colors.inkMuted, marginTop: 4 },
  total: { fontFamily: fonts.bodyBold, fontSize: 28, color: colors.primary, marginBottom: spacing.sm },
  wm: { fontFamily: fonts.body, color: colors.warning, marginBottom: spacing.lg, fontSize: 13 },
  li: { marginBottom: spacing.md, paddingBottom: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  liDesc: { fontFamily: fonts.bodySemi, fontSize: 16, color: colors.ink },
  liMeta: { fontFamily: fonts.body, color: colors.inkMuted, marginTop: 4 },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg },
  photo: { width: 96, height: 96, borderRadius: 8, backgroundColor: colors.border },
  section: { fontFamily: fonts.bodyBold, marginBottom: spacing.sm, marginTop: spacing.md, color: colors.ink },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.lg },
});
