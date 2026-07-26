import React, { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { format, parseISO } from 'date-fns';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { StatusChip } from '@/components/ui/StatusChip';
import { useApp } from '@/store/AppProvider';
import { uid } from '@/lib/id';
import { colors, fonts, spacing } from '@/lib/theme';
import type { JobStatus } from '@/types/models';

const PIPELINE: JobStatus[] = ['scheduled', 'en_route', 'on_site', 'completed', 'cancelled'];

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    state,
    setJobStatus,
    upsertJob,
    createInvoiceFromJob,
    deleteJob,
    attachPhoto,
  } = useApp();
  const router = useRouter();
  const job = state.jobs.find((j) => j.id === id);
  const customer = state.customers.find((c) => c.id === job?.customer_id);
  const [partDesc, setPartDesc] = useState('');
  const [reschedule, setReschedule] = useState('');
  const [busy, setBusy] = useState(false);

  if (!job) {
    return (
      <Screen>
        <Text>Job not found</Text>
      </Screen>
    );
  }

  const toggleCheck = async (itemId: string) => {
    await upsertJob({
      ...job,
      checklist: job.checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c)),
    });
  };

  const addPart = async () => {
    if (!partDesc.trim()) return;
    await upsertJob({
      ...job,
      parts_used: [
        ...job.parts_used,
        { id: uid('part'), description: partDesc.trim(), qty: 1 },
      ],
    });
    setPartDesc('');
  };

  const pickPhoto = async (kind: 'before' | 'after') => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled && res.assets[0]?.uri) {
      await attachPhoto('job', job.id, res.assets[0].uri, kind);
    }
  };

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{job.title}</Text>
          {customer ? <Text style={styles.meta}>{customer.name}</Text> : null}
          {job.address ? <Text style={styles.meta}>{job.address}</Text> : null}
          {job.scheduled_start ? (
            <Text style={styles.meta}>
              {format(parseISO(job.scheduled_start), 'EEE MMM d · h:mm a')}
              {job.duration_minutes ? ` · ${job.duration_minutes}m` : ''}
            </Text>
          ) : null}
        </View>
        <StatusChip status={job.status} />
      </View>

      <Text style={styles.section}>Status pipeline</Text>
      <View style={styles.statusRow}>
        {PIPELINE.map((s) => (
          <Button
            key={s}
            title={s.replace('_', ' ')}
            variant={job.status === s ? 'primary' : 'secondary'}
            onPress={() => setJobStatus(job.id, s)}
            style={{ marginRight: 8, marginBottom: 8 }}
          />
        ))}
      </View>

      <Text style={styles.section}>Checklist</Text>
      {job.checklist.map((c) => (
        <Pressable key={c.id} onPress={() => toggleCheck(c.id)} style={styles.checkRow}>
          <Text style={styles.checkBox}>{c.done ? '☑' : '☐'}</Text>
          <Text style={[styles.checkLabel, c.done && styles.checkDone]}>{c.label}</Text>
        </Pressable>
      ))}

      <Text style={styles.section}>Parts used</Text>
      {job.parts_used.map((p) => (
        <Text key={p.id} style={styles.meta}>
          · {p.description} × {p.qty}
        </Text>
      ))}
      <TextField label="Add part" value={partDesc} onChangeText={setPartDesc} placeholder="Copper fitting 1/2&quot;" />
      <Button title="Log part" variant="secondary" onPress={addPart} fullWidth />

      <Text style={styles.section}>Photos</Text>
      <View style={styles.photoActions}>
        <Button title="Before" variant="secondary" onPress={() => pickPhoto('before')} style={{ flex: 1 }} />
        <Button title="After" variant="secondary" onPress={() => pickPhoto('after')} style={{ flex: 1 }} />
      </View>
      <View style={styles.photos}>
        {[...job.before_photos, ...job.after_photos].map((uri) => (
          <Image key={uri} source={{ uri }} style={styles.photo} />
        ))}
      </View>

      {job.notes ? (
        <>
          <Text style={styles.section}>Notes</Text>
          <Text style={styles.meta}>{job.notes}</Text>
        </>
      ) : null}
      {job.travel_notes ? (
        <>
          <Text style={styles.section}>Travel / parking</Text>
          <Text style={styles.meta}>{job.travel_notes}</Text>
        </>
      ) : null}

      <Text style={styles.section}>Reschedule</Text>
      <TextField
        label="New start (YYYY-MM-DDTHH:mm)"
        value={reschedule}
        onChangeText={setReschedule}
        placeholder={job.scheduled_start?.slice(0, 16) || ''}
      />
      <Button
        title="Reschedule"
        variant="secondary"
        fullWidth
        onPress={async () => {
          if (!reschedule) return;
          const start = new Date(reschedule);
          const end = new Date(start.getTime() + (job.duration_minutes || 60) * 60 * 1000);
          await upsertJob({
            ...job,
            scheduled_start: start.toISOString(),
            scheduled_end: end.toISOString(),
            status: 'scheduled',
          });
          Alert.alert('Rescheduled');
        }}
      />

      <Button
        title="Create invoice"
        variant="accent"
        fullWidth
        style={{ marginTop: spacing.lg }}
        loading={busy}
        onPress={async () => {
          try {
            setBusy(true);
            const inv = await createInvoiceFromJob(job.id);
            router.push(`/invoice/${inv.id}`);
          } catch (e: any) {
            Alert.alert('Error', e.message);
          } finally {
            setBusy(false);
          }
        }}
      />

      {job.estimate_id ? (
        <Button
          title="View estimate"
          variant="secondary"
          fullWidth
          style={{ marginTop: spacing.md }}
          onPress={() => router.push(`/estimate/${job.estimate_id}`)}
        />
      ) : null}

      <Button
        title="Delete job"
        variant="danger"
        fullWidth
        style={{ marginTop: spacing.xl }}
        onPress={() =>
          Alert.alert('Delete job?', undefined, [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: async () => {
                await deleteJob(job.id);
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
  header: { flexDirection: 'row', gap: 12, marginBottom: spacing.lg },
  title: { fontFamily: fonts.display, fontSize: 30, color: colors.ink },
  meta: { fontFamily: fonts.body, color: colors.inkMuted, marginTop: 4, lineHeight: 20 },
  section: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.ink,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap' },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 },
  checkBox: { fontSize: 22, color: colors.primary },
  checkLabel: { fontFamily: fonts.body, fontSize: 16, color: colors.ink },
  checkDone: { textDecorationLine: 'line-through', color: colors.inkSoft },
  photoActions: { flexDirection: 'row', gap: 8, marginBottom: spacing.md },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photo: { width: 96, height: 96, borderRadius: 8, backgroundColor: colors.border },
});
