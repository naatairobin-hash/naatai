import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import type { LineItem, LineItemType } from '@/types/models';
import { uid } from '@/lib/id';
import { formatMoney, lineTotal } from '@/lib/money';
import { colors, fonts, radii, spacing } from '@/lib/theme';

type Props = {
  items: LineItem[];
  onChange: (items: LineItem[]) => void;
  defaultLaborRate?: number;
  defaultMarkup?: number;
  currency?: string;
};

export function LineItemsEditor({
  items,
  onChange,
  defaultLaborRate = 95,
  defaultMarkup = 25,
  currency = 'USD',
}: Props) {
  const update = (id: string, patch: Partial<LineItem>) => {
    onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  };

  const add = (type: LineItemType) => {
    onChange([
      ...items,
      {
        id: uid('li'),
        description: type === 'labor' ? 'Labor' : 'Material',
        type,
        qty: type === 'labor' ? 1 : 1,
        unit_cost: type === 'labor' ? defaultLaborRate : 0,
        markup_pct: type === 'labor' ? 0 : defaultMarkup,
        taxable: type === 'material',
        sort_order: items.length,
      },
    ]);
  };

  const remove = (id: string) => onChange(items.filter((i) => i.id !== id));

  return (
    <View>
      {items.map((item) => (
        <View key={item.id} style={styles.card}>
          <View style={styles.rowTop}>
            <Text style={styles.type}>{item.type}</Text>
            <Pressable onPress={() => remove(item.id)} hitSlop={10}>
              <Text style={styles.remove}>Remove</Text>
            </Pressable>
          </View>
          <TextField
            label="Description"
            value={item.description}
            onChangeText={(description) => update(item.id, { description })}
          />
          <View style={styles.row}>
            <TextField
              label="Qty"
              value={String(item.qty)}
              onChangeText={(v) => update(item.id, { qty: parseFloat(v) || 0 })}
              keyboardType="decimal-pad"
              containerStyle={{ flex: 1 }}
            />
            <TextField
              label="Unit $"
              value={String(item.unit_cost)}
              onChangeText={(v) => update(item.id, { unit_cost: parseFloat(v) || 0 })}
              keyboardType="decimal-pad"
              containerStyle={{ flex: 1 }}
            />
            <TextField
              label="Markup %"
              value={String(item.markup_pct)}
              onChangeText={(v) => update(item.id, { markup_pct: parseFloat(v) || 0 })}
              keyboardType="decimal-pad"
              containerStyle={{ flex: 1 }}
            />
          </View>
          <Pressable
            onPress={() => update(item.id, { taxable: !item.taxable })}
            style={styles.taxToggle}
          >
            <Text style={styles.taxText}>{item.taxable ? 'Taxable ✓' : 'Not taxable'}</Text>
          </Pressable>
          <Text style={styles.lineTotal}>Line: {formatMoney(lineTotal(item), currency)}</Text>
        </View>
      ))}
      <View style={styles.addRow}>
        <Button title="+ Labor" variant="secondary" onPress={() => add('labor')} style={{ flex: 1 }} />
        <Button title="+ Material" variant="secondary" onPress={() => add('material')} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  type: {
    fontFamily: fonts.bodyBold,
    textTransform: 'uppercase',
    fontSize: 12,
    color: colors.primary,
    letterSpacing: 0.8,
  },
  remove: { fontFamily: fonts.bodySemi, color: colors.danger, fontSize: 14 },
  row: { flexDirection: 'row', gap: 8 },
  taxToggle: { marginBottom: spacing.sm },
  taxText: { fontFamily: fonts.bodyMed, color: colors.inkMuted },
  lineTotal: {
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    color: colors.ink,
    textAlign: 'right',
  },
  addRow: { flexDirection: 'row', gap: 8, marginBottom: spacing.lg },
});
