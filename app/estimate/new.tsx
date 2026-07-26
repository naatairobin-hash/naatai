import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { LineItemsEditor } from '@/components/LineItemsEditor';
import { useApp } from '@/store/AppProvider';
import { useMoney } from '@/hooks/useMoney';
import { uid } from '@/lib/id';
import type { LineItem } from '@/types/models';
import { colors, fonts, radii, spacing } from '@/lib/theme';

export default function NewEstimateScreen() {
  const { customerId, templateId } = useLocalSearchParams<{
    customerId?: string;
    templateId?: string;
  }>();
  const { state, upsertEstimate, saveDraftEstimate } = useApp();
  const router = useRouter();
  const money = useMoney();
  const biz = state.business!;

  const draft = state.draft_estimate;
  const tpl = state.templates.find((t) => t.id === templateId);

  const [title, setTitle] = useState(draft?.title || tpl?.name || '');
  const [selectedCustomer, setSelectedCustomer] = useState(customerId || draft?.customer_id || '');
  const [notes, setNotes] = useState(draft?.notes || tpl?.notes || '');
  const [deposit, setDeposit] = useState(draft?.deposit_amount ? String(draft.deposit_amount) : '');
  const [items, setItems] = useState<LineItem[]>(
    draft?.line_items ||
      tpl?.line_items.map((li, i) => ({ ...li, id: uid('li'), sort_order: i })) ||
      [
        {
          id: uid('li'),
          description: 'Labor',
          type: 'labor',
          qty: 1,
          unit_cost: biz.default_labor_rate,
          markup_pct: 0,
          taxable: false,
          sort_order: 0,
        },
      ]
  );
  const [photos, setPhotos] = useState<string[]>(draft?.photo_urls || []);
  const [loading, setLoading] = useState(false);

  const totals = useMemo(() => money.totals(items), [items, money]);

  useEffect(() => {
    const t = setTimeout(() => {
      saveDraftEstimate({
        title,
        customer_id: selectedCustomer || null,
        notes,
        deposit_amount: deposit ? parseFloat(deposit) : null,
        line_items: items,
        photo_urls: photos,
      });
    }, 400);
    return () => clearTimeout(t);
  }, [title, selectedCustomer, notes, deposit, items, photos]);

  const addPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!res.canceled && res.assets[0]?.uri) {
      setPhotos((p) => [...p, res.assets[0].uri]);
    }
  };

  const save = async (status: 'draft' | 'sent' = 'draft') => {
    if (!title.trim()) {
      Alert.alert('Title required');
      return;
    }
    try {
      setLoading(true);
      const est = await upsertEstimate({
        title,
        customer_id: selectedCustomer || null,
        notes,
        deposit_amount: deposit ? parseFloat(deposit) : null,
        line_items: items,
        photo_urls: photos,
        status,
      });
      router.replace(`/estimate/${est.id}`);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Text style={styles.hint}>Draft auto-saves on this device while you edit.</Text>
      <TextField label="Title" value={title} onChangeText={setTitle} placeholder="Water heater install" />

      <Text style={styles.label}>Customer</Text>
      <View style={styles.chips}>
        <Pressable
          onPress={() => setSelectedCustomer('')}
          style={[styles.chip, !selectedCustomer && styles.chipOn]}
        >
          <Text style={[styles.chipText, !selectedCustomer && styles.chipTextOn]}>None</Text>
        </Pressable>
        {state.customers.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => setSelectedCustomer(c.id)}
            style={[styles.chip, selectedCustomer === c.id && styles.chipOn]}
          >
            <Text style={[styles.chipText, selectedCustomer === c.id && styles.chipTextOn]}>{c.name}</Text>
          </Pressable>
        ))}
      </View>

      {state.templates.length > 0 ? (
        <>
          <Text style={styles.label}>Apply template</Text>
          <View style={styles.chips}>
            {state.templates.map((t) => (
              <Pressable
                key={t.id}
                onPress={() => {
                  setTitle((prev) => prev || t.name);
                  setNotes(t.notes || notes);
                  setItems(t.line_items.map((li, i) => ({ ...li, id: uid('li'), sort_order: i })));
                }}
                style={styles.chip}
              >
                <Text style={styles.chipText}>{t.name}</Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}

      <Text style={[styles.label, { marginTop: spacing.md }]}>Line items</Text>
      <LineItemsEditor
        items={items}
        onChange={setItems}
        defaultLaborRate={biz.default_labor_rate}
        defaultMarkup={biz.default_markup_pct}
        currency={biz.currency}
      />

      <TextField
        label="Deposit (optional $)"
        value={deposit}
        onChangeText={setDeposit}
        keyboardType="decimal-pad"
      />
      <TextField
        label="Notes"
        value={notes}
        onChangeText={setNotes}
        multiline
        style={{ minHeight: 80, textAlignVertical: 'top' }}
      />

      <Button title={`Add photo (${photos.length})`} variant="secondary" onPress={addPhoto} fullWidth />

      <View style={styles.totals}>
        <Text style={styles.totalLine}>Subtotal {money.format(totals.subtotal)}</Text>
        <Text style={styles.totalLine}>Tax {money.format(totals.tax)}</Text>
        <Text style={styles.totalBig}>Total {money.format(totals.total)}</Text>
      </View>

      <Button title="Save draft" onPress={() => save('draft')} loading={loading} fullWidth />
      <Button
        title="Save & mark sent"
        variant="accent"
        onPress={() => save('sent')}
        loading={loading}
        fullWidth
        style={{ marginTop: spacing.md }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hint: { fontFamily: fonts.body, color: colors.inkSoft, marginBottom: spacing.md, fontSize: 13 },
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
  chipText: { fontFamily: fonts.bodyMed, color: colors.ink, fontSize: 14 },
  chipTextOn: { color: '#fff' },
  totals: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginVertical: spacing.lg,
  },
  totalLine: { fontFamily: fonts.body, color: colors.inkMuted, marginBottom: 4 },
  totalBig: { fontFamily: fonts.bodyBold, fontSize: 22, color: colors.ink, marginTop: 6 },
});
