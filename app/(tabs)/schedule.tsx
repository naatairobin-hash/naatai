import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  addDays,
  format,
  isSameDay,
  parseISO,
  startOfWeek,
  eachDayOfInterval,
} from 'date-fns';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { ListRow } from '@/components/ui/ListRow';
import { StatusChip } from '@/components/ui/StatusChip';
import { useApp } from '@/store/AppProvider';
import { colors, fonts, radii, spacing } from '@/lib/theme';

export default function ScheduleScreen() {
  const { state, canCreateJob } = useApp();
  const router = useRouter();
  const [view, setView] = useState<'day' | 'week'>('day');
  const [anchor, setAnchor] = useState(new Date());

  const weekDays = useMemo(() => {
    const start = startOfWeek(anchor, { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end: addDays(start, 6) });
  }, [anchor]);

  const jobsForDay = (day: Date) =>
    state.jobs
      .filter((j) => j.scheduled_start && isSameDay(parseISO(j.scheduled_start), day))
      .sort((a, b) => (a.scheduled_start || '').localeCompare(b.scheduled_start || ''));

  const dayJobs = jobsForDay(anchor);

  return (
    <Screen>
      <Text style={styles.title}>Schedule</Text>
      <View style={styles.toggle}>
        <Pressable onPress={() => setView('day')} style={[styles.toggleBtn, view === 'day' && styles.toggleOn]}>
          <Text style={[styles.toggleText, view === 'day' && styles.toggleTextOn]}>Day</Text>
        </Pressable>
        <Pressable onPress={() => setView('week')} style={[styles.toggleBtn, view === 'week' && styles.toggleOn]}>
          <Text style={[styles.toggleText, view === 'week' && styles.toggleTextOn]}>Week</Text>
        </Pressable>
      </View>

      <View style={styles.nav}>
        <Button
          title="Prev"
          variant="secondary"
          onPress={() => setAnchor(addDays(anchor, view === 'day' ? -1 : -7))}
          style={{ flex: 1 }}
        />
        <Text style={styles.dateLabel}>
          {view === 'day' ? format(anchor, 'EEE, MMM d') : `Week of ${format(weekDays[0], 'MMM d')}`}
        </Text>
        <Button
          title="Next"
          variant="secondary"
          onPress={() => setAnchor(addDays(anchor, view === 'day' ? 1 : 7))}
          style={{ flex: 1 }}
        />
      </View>

      <Button
        title="New job"
        onPress={() => {
          if (!canCreateJob) {
            router.push('/paywall');
            return;
          }
          router.push('/job/new');
        }}
        fullWidth
        style={{ marginBottom: spacing.lg }}
      />

      {view === 'week' ? (
        weekDays.map((day) => {
          const jobs = jobsForDay(day);
          return (
            <View key={day.toISOString()} style={styles.weekBlock}>
              <Pressable onPress={() => { setAnchor(day); setView('day'); }}>
                <Text style={styles.weekDay}>{format(day, 'EEE M/d')}</Text>
              </Pressable>
              {jobs.length === 0 ? (
                <Text style={styles.emptySmall}>—</Text>
              ) : (
                jobs.map((j) => (
                  <ListRow
                    key={j.id}
                    title={j.title}
                    subtitle={j.scheduled_start ? format(parseISO(j.scheduled_start), 'h:mm a') : undefined}
                    right={<StatusChip status={j.status} />}
                    onPress={() => router.push(`/job/${j.id}`)}
                  />
                ))
              )}
            </View>
          );
        })
      ) : dayJobs.length === 0 ? (
        <Text style={styles.empty}>Nothing scheduled. Add a job or convert an accepted estimate.</Text>
      ) : (
        dayJobs.map((j) => (
          <ListRow
            key={j.id}
            title={j.title}
            subtitle={[
              j.scheduled_start ? format(parseISO(j.scheduled_start), 'h:mm a') : null,
              j.address,
            ]
              .filter(Boolean)
              .join(' · ')}
            right={<StatusChip status={j.status} />}
            onPress={() => router.push(`/job/${j.id}`)}
          />
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.display, fontSize: 36, color: colors.ink, marginBottom: spacing.md },
  toggle: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  toggleBtn: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  toggleOn: { backgroundColor: colors.primary },
  toggleText: { fontFamily: fonts.bodySemi, color: colors.inkMuted },
  toggleTextOn: { color: '#fff' },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.md },
  dateLabel: {
    flex: 1.4,
    textAlign: 'center',
    fontFamily: fonts.bodySemi,
    fontSize: 15,
    color: colors.ink,
  },
  empty: { fontFamily: fonts.body, color: colors.inkMuted, lineHeight: 22 },
  emptySmall: { fontFamily: fonts.body, color: colors.inkSoft, marginBottom: spacing.md },
  weekBlock: { marginBottom: spacing.md },
  weekDay: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
});
