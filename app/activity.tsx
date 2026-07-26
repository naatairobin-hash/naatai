import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { Screen } from '@/components/ui/Screen';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/store/AppProvider';
import { colors, fonts, radii, spacing } from '@/lib/theme';

export default function ActivityScreen() {
  const { state, markActivityRead } = useApp();

  if (state.activity.length === 0) {
    return (
      <Screen>
        <EmptyState title="No activity yet" body="Estimate accepts, invoice payments, and upgrades show up here." />
      </Screen>
    );
  }

  return (
    <Screen>
      {state.activity.map((a) => (
        <Pressable
          key={a.id}
          onPress={() => markActivityRead(a.id)}
          style={[styles.row, !a.read && styles.unread]}
        >
          <Text style={styles.title}>{a.title}</Text>
          {a.body ? <Text style={styles.body}>{a.body}</Text> : null}
          <Text style={styles.time}>
            {formatDistanceToNow(parseISO(a.created_at), { addSuffix: true })}
          </Text>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  unread: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  title: { fontFamily: fonts.bodySemi, fontSize: 16, color: colors.ink },
  body: { fontFamily: fonts.body, color: colors.inkMuted, marginTop: 4 },
  time: { fontFamily: fonts.body, color: colors.inkSoft, marginTop: 8, fontSize: 12 },
});
