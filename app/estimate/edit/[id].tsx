import React, { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { LineItemsEditor } from '@/components/LineItemsEditor';
import { useApp } from '@/store/AppProvider';
import { useMoney } from '@/hooks/useMoney';
import type { LineItem } from '@/types/models';
import { colors, fonts, radii, spacing } from '@/lib/theme';

export default function EditEstimateScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, upsertEstimate } = useApp();
  const router = useRouter();
  const money = useMoney();
  const existing = state.estimates.find((e) => e.id === id);
  const biz = state.business!;

  const [title, setTitle] = useState(existing?.title || '');
  const [notes, setNotes] = useState(existing?.notes || '');
  const [deposit, setDeposit] = useState(
    existing?.deposit_amount != null ? String(existing.deposit_amount) : ''
  );
  const [items, setItems] = useState<LineItem[]>(existing?.line_items || []);
  const [photos, setPhotos] = useState<string[]>(existing?.photo_urls || []);
  const [loading, setLoading] = useState(false);
  const totals = useMemo(() => money.totals(items), [items, money]);

  if (!existing) {
    return (
      <Screen>
        <Text>Estimate not found</Text>
      </Screen>
    );
  }

  const save = async () => {
    try {
      setLoading(true);
      await upsertEstimate({
        ...existing,
        title,
        notes,
        deposit_amount: deposit ? parseFloat(deposit) : null,
        line_items: items,
        photo_urls: photos,
      });
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <TextField label="Title" value={title} onChangeText={setTitle} />
      <LineItemsEditor
        items={items}
        onChange={setItems}
        defaultLaborRate={biz.default_labor_rate}
        defaultMarkup={biz.default_markup_pct}
      />
      <TextField label="Deposit $" value={deposit} onChangeText={setDeposit} keyboardType="decimal-pad" />
      <TextField label="Notes" value={notes} onChangeText={setNotes} multiline style={{ minHeight: 80 }} />
      <Button
        title={`Add photo (${photos.length})`}
        variant="secondary"
        onPress={async () => {
          const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
          if (!res.canceled && res.assets[0]?.uri) setPhotos((p) => [...p, res.assets[0].uri]);
        }}
        fullWidth
      />
      <View style={styles.totals}>
        <Text style={styles.totalBig}>Total {money.format(totals.total)}</Text>
      </View>
      <Button title="Save" onPress={save} loading={loading} fullWidth />
    </Screen>
  );
}

const styles = StyleSheet.create({
  totals: {
    marginVertical: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  totalBig: { fontFamily: fonts.bodyBold, fontSize: 22, color: colors.ink },
});
