import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/store/AppProvider';
import { colors, fonts, radii, spacing } from '@/lib/theme';

export default function NewJobScreen() {
  const { state, upsertJob, canCreateJob } = useApp();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [address, setAddress] = useState('');
  const [when, setWhen] = useState(() => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [duration, setDuration] = useState('120');
  const [notes, setNotes] = useState('');
  const [travel, setTravel] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!canCreateJob) router.replace('/paywall');
  }, [canCreateJob, router]);

  const save = async () => {
    if (!title.trim()) {
      Alert.alert('Title required');
      return;
    }
    try {
      setLoading(true);
      const start = new Date(when);
      const mins = parseInt(duration, 10) || 60;
      const end = new Date(start.getTime() + mins * 60 * 1000);
      const job = await upsertJob({
        title,
        customer_id: customerId || null,
        address:
          address ||
          state.customers.find((c) => c.id === customerId)?.address ||
          '',
        scheduled_start: start.toISOString(),
        scheduled_end: end.toISOString(),
        duration_minutes: mins,
        notes,
        travel_notes: travel,
        status: 'scheduled',
      });
      router.replace(`/job/${job.id}`);
    } catch (e: any) {
      if (e.message === 'FREE_LIMIT') router.replace('/paywall');
      else Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <TextField label="Job title" value={title} onChangeText={setTitle} placeholder="Water heater install" />
      <Text style={styles.label}>Customer</Text>
      <View style={styles.chips}>
        <Pressable onPress={() => setCustomerId('')} style={[styles.chip, !customerId && styles.chipOn]}>
          <Text style={[styles.chipText, !customerId && styles.chipTextOn]}>None</Text>
        </Pressable>
        {state.customers.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => {
              setCustomerId(c.id);
              if (!address && c.address) setAddress(c.address);
            }}
            style={[styles.chip, customerId === c.id && styles.chipOn]}
          >
            <Text style={[styles.chipText, customerId === c.id && styles.chipTextOn]}>{c.name}</Text>
          </Pressable>
        ))}
      </View>
      <TextField label="Address" value={address} onChangeText={setAddress} />
      <TextField
        label="Start (YYYY-MM-DDTHH:mm)"
        value={when}
        onChangeText={setWhen}
        placeholder="2026-07-27T09:00"
      />
      <TextField label="Duration (minutes)" value={duration} onChangeText={setDuration} keyboardType="number-pad" />
      <TextField label="Notes" value={notes} onChangeText={setNotes} multiline style={{ minHeight: 70 }} />
      <TextField label="Travel / parking" value={travel} onChangeText={setTravel} />
      <Button title="Schedule job" onPress={save} loading={loading} fullWidth />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: fonts.bodyMed, color: colors.inkMuted, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg },
  chip: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontFamily: fonts.bodyMed, color: colors.ink },
  chipTextOn: { color: '#fff' },
});
