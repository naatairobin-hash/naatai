import React, { useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/store/AppProvider';

export default function BusinessSettingsScreen() {
  const { state, updateBusiness } = useApp();
  const router = useRouter();
  const b = state.business!;
  const [name, setName] = useState(b.name);
  const [phone, setPhone] = useState(b.phone);
  const [serviceArea, setServiceArea] = useState(b.service_area || '');
  const [labor, setLabor] = useState(String(b.default_labor_rate));
  const [markup, setMarkup] = useState(String(b.default_markup_pct));
  const [tax, setTax] = useState(String(b.tax_rate));
  const [brand, setBrand] = useState(b.brand_color);
  const [terms, setTerms] = useState(b.terms || '');
  const [payNote, setPayNote] = useState(b.payment_methods_note || '');
  const [loading, setLoading] = useState(false);

  const save = async () => {
    try {
      setLoading(true);
      await updateBusiness({
        name,
        phone,
        service_area: serviceArea,
        default_labor_rate: parseFloat(labor) || 0,
        default_markup_pct: parseFloat(markup) || 0,
        tax_rate: parseFloat(tax) || 0,
        brand_color: brand,
        terms,
        payment_methods_note: payNote,
      });
      Alert.alert('Saved');
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <TextField label="Business name" value={name} onChangeText={setName} />
      <TextField label="Phone" value={phone} onChangeText={setPhone} />
      <TextField label="Service area" value={serviceArea} onChangeText={setServiceArea} />
      <TextField label="Default labor rate" value={labor} onChangeText={setLabor} keyboardType="decimal-pad" />
      <TextField label="Default markup %" value={markup} onChangeText={setMarkup} keyboardType="decimal-pad" />
      <TextField label="Tax rate %" value={tax} onChangeText={setTax} keyboardType="decimal-pad" />
      <TextField label="Brand color (hex)" value={brand} onChangeText={setBrand} />
      <TextField label="Terms & conditions" value={terms} onChangeText={setTerms} multiline style={{ minHeight: 90 }} />
      <TextField label="Payment methods note" value={payNote} onChangeText={setPayNote} />
      <Button title="Save" onPress={save} loading={loading} fullWidth />
    </Screen>
  );
}
