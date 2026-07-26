import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radii } from '@/lib/theme';

const MAP: Record<string, { bg: string; fg: string }> = {
  draft: { bg: '#E5E7EB', fg: '#374151' },
  sent: { bg: '#DBEAFE', fg: '#1D4ED8' },
  accepted: { bg: colors.successSoft, fg: colors.success },
  declined: { bg: colors.dangerSoft, fg: colors.danger },
  expired: { bg: '#FEF3C7', fg: '#B45309' },
  scheduled: { bg: '#DBEAFE', fg: '#1D4ED8' },
  en_route: { bg: colors.accentSoft, fg: colors.accent },
  on_site: { bg: '#E0E7FF', fg: '#3730A3' },
  completed: { bg: colors.successSoft, fg: colors.success },
  cancelled: { bg: colors.dangerSoft, fg: colors.danger },
  partially_paid: { bg: colors.accentSoft, fg: colors.warning },
  paid: { bg: colors.successSoft, fg: colors.success },
  overdue: { bg: colors.dangerSoft, fg: colors.danger },
  free: { bg: '#E5E7EB', fg: '#374151' },
  pro: { bg: colors.accentSoft, fg: colors.accent },
};

export function StatusChip({ status }: { status: string }) {
  const theme = MAP[status] || MAP.draft;
  const label = status.replace(/_/g, ' ');
  return (
    <View style={[styles.chip, { backgroundColor: theme.bg }]}>
      <Text style={[styles.text, { color: theme.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.sm,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: fonts.bodySemi,
    fontSize: 12,
    textTransform: 'capitalize',
  },
});
