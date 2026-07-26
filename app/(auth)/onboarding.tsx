import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/store/AppProvider';
import { colors, fonts, radii, spacing } from '@/lib/theme';
import type { TradeType } from '@/types/models';

const TRADES: { id: TradeType; label: string }[] = [
  { id: 'plumbing', label: 'Plumbing' },
  { id: 'hvac', label: 'HVAC' },
  { id: 'electrical', label: 'Electrical' },
  { id: 'handyman', label: 'Handyman' },
];

export default function OnboardingScreen() {
  const { completeOnboarding, state } = useApp();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceArea, setServiceArea] = useState('');
  const [trades, setTrades] = useState<TradeType[]>(['plumbing']);
  const [labor, setLabor] = useState('95');
  const [markup, setMarkup] = useState('25');
  const [tax, setTax] = useState('8.25');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (state.business?.onboarding_completed) {
      router.replace('/(tabs)');
    }
  }, [state.business?.onboarding_completed, router]);

  const toggleTrade = (t: TradeType) => {
    setTrades((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const finish = async () => {
    if (!name.trim()) {
      Alert.alert('Business name required');
      return;
    }
    if (!trades.length) {
      Alert.alert('Pick at least one trade');
      return;
    }
    try {
      setLoading(true);
      await completeOnboarding({
        name,
        phone,
        service_area: serviceArea,
        trade_types: trades,
        default_labor_rate: parseFloat(labor) || 95,
        default_markup_pct: parseFloat(markup) || 25,
        tax_rate: parseFloat(tax) || 0,
      });
      router.replace('/(tabs)');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Text style={styles.kicker}>Step {step + 1} of 2</Text>
      <Text style={styles.title}>{step === 0 ? 'Your business' : 'Rates & tax'}</Text>
      <Text style={styles.sub}>
        {step === 0
          ? 'This shows on estimates and invoices.'
          : 'Defaults speed up on-site estimates. Change anytime in Settings.'}
      </Text>

      {step === 0 ? (
        <>
          <TextField label="Business name" value={name} onChangeText={setName} placeholder="Torres Plumbing Co." />
          <TextField label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="(555) 555-0100" />
          <TextField label="Service area" value={serviceArea} onChangeText={setServiceArea} placeholder="Austin metro" />
          <Text style={styles.label}>Trades</Text>
          <View style={styles.chips}>
            {TRADES.map((t) => {
              const on = trades.includes(t.id);
              return (
                <Pressable
                  key={t.id}
                  onPress={() => toggleTrade(t.id)}
                  style={[styles.chip, on && styles.chipOn]}
                >
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>{t.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <Button title="Continue" onPress={() => setStep(1)} fullWidth style={{ marginTop: spacing.lg }} />
        </>
      ) : (
        <>
          <TextField
            label="Default labor rate ($/hr)"
            value={labor}
            onChangeText={setLabor}
            keyboardType="decimal-pad"
          />
          <TextField
            label="Default material markup (%)"
            value={markup}
            onChangeText={setMarkup}
            keyboardType="decimal-pad"
          />
          <TextField label="Tax rate (%)" value={tax} onChangeText={setTax} keyboardType="decimal-pad" />
          <Button title="Back" variant="secondary" onPress={() => setStep(0)} fullWidth />
          <Button
            title="Finish setup"
            onPress={finish}
            loading={loading}
            fullWidth
            style={{ marginTop: spacing.md }}
          />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: {
    fontFamily: fonts.bodySemi,
    color: colors.accent,
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 34,
    color: colors.ink,
  },
  sub: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.inkMuted,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
    lineHeight: 22,
  },
  label: {
    fontFamily: fonts.bodyMed,
    fontSize: 14,
    color: colors.inkMuted,
    marginBottom: spacing.sm,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontFamily: fonts.bodySemi, color: colors.ink },
  chipTextOn: { color: '#fff' },
});
