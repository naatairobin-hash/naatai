import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { format, parseISO, isSameDay } from 'date-fns';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { ListRow } from '@/components/ui/ListRow';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatusChip } from '@/components/ui/StatusChip';
import { useApp } from '@/store/AppProvider';
import { useMoney } from '@/hooks/useMoney';
import { colors, fonts, radii, spacing } from '@/lib/theme';

export default function HomeScreen() {
  const router = useRouter();
  const { state, isPro, activeJobsThisMonth, canCreateJob } = useApp();
  const money = useMoney();
  const biz = state.business;

  const todayJobs = useMemo(() => {
    const today = new Date();
    return state.jobs
      .filter((j) => j.scheduled_start && isSameDay(parseISO(j.scheduled_start), today))
      .sort((a, b) => (a.scheduled_start || '').localeCompare(b.scheduled_start || ''));
  }, [state.jobs]);

  const openEstimates = state.estimates.filter((e) => e.status === 'draft' || e.status === 'sent');
  const unread = state.activity.filter((a) => !a.read).length;

  return (
    <Screen>
      <View style={styles.top}>
        <View style={{ flex: 1 }}>
          <Text style={styles.brand}>JobForge</Text>
          <Text style={styles.biz}>{biz?.name || 'Your business'}</Text>
        </View>
        <Pressable style={styles.bell} onPress={() => router.push('/activity')}>
          <Text style={styles.bellText}>Activity</Text>
          {unread > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unread}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      <View style={styles.planBar}>
        <Text style={styles.planText}>
          {isPro ? 'Pro plan' : `Free · ${activeJobsThisMonth}/5 jobs this month`}
        </Text>
        {!isPro ? (
          <Pressable onPress={() => router.push('/paywall')}>
            <Text style={styles.upgrade}>Upgrade</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.actions}>
        <Button
          title="New estimate"
          onPress={() => router.push('/estimate/new')}
          style={{ flex: 1 }}
        />
        <Button
          title="New job"
          variant="accent"
          onPress={() => {
            if (!canCreateJob) {
              router.push('/paywall');
              return;
            }
            router.push('/job/new');
          }}
          style={{ flex: 1 }}
        />
      </View>
      <Button
        title="Add customer"
        variant="secondary"
        onPress={() => router.push('/customer/new')}
        fullWidth
        style={{ marginBottom: spacing.xl }}
      />

      <SectionHeader title="Today" actionLabel="Schedule" onAction={() => router.push('/(tabs)/schedule')} />
      {todayJobs.length === 0 ? (
        <Text style={styles.empty}>No jobs scheduled today. Tap New job to add one.</Text>
      ) : (
        todayJobs.map((j) => (
          <ListRow
            key={j.id}
            title={j.title}
            subtitle={
              j.scheduled_start
                ? `${format(parseISO(j.scheduled_start), 'h:mm a')}${j.address ? ` · ${j.address}` : ''}`
                : j.address
            }
            right={<StatusChip status={j.status} />}
            onPress={() => router.push(`/job/${j.id}`)}
          />
        ))
      )}

      <SectionHeader title="Open estimates" actionLabel="All" onAction={() => router.push('/estimates')} />
      {openEstimates.length === 0 ? (
        <Text style={styles.empty}>No open estimates. Create one on-site in under 3 minutes.</Text>
      ) : (
        openEstimates.slice(0, 4).map((e) => {
          const totals = money.totals(e.line_items);
          return (
            <ListRow
              key={e.id}
              title={`${e.number} · ${e.title}`}
              subtitle={money.format(totals.total)}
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
  top: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.md },
  brand: {
    fontFamily: fonts.display,
    fontSize: 40,
    color: colors.primary,
    letterSpacing: 0.4,
  },
  biz: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.inkMuted,
    marginTop: 2,
  },
  bell: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bellText: { fontFamily: fonts.bodySemi, color: colors.ink, fontSize: 14 },
  badge: {
    backgroundColor: colors.accent,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  badgeText: { color: '#fff', fontSize: 11, fontFamily: fonts.bodyBold },
  planBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.accentSoft,
    padding: spacing.md,
    borderRadius: radii.md,
    marginBottom: spacing.lg,
  },
  planText: { fontFamily: fonts.bodyMed, color: colors.warning, fontSize: 14 },
  upgrade: { fontFamily: fonts.bodyBold, color: colors.accent, fontSize: 14 },
  actions: { flexDirection: 'row', gap: 10, marginBottom: spacing.md },
  empty: {
    fontFamily: fonts.body,
    color: colors.inkMuted,
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
});
