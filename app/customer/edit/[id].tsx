import React, { useState } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/store/AppProvider';

export default function EditCustomerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, upsertCustomer } = useApp();
  const router = useRouter();
  const existing = state.customers.find((c) => c.id === id);
  const [name, setName] = useState(existing?.name || '');
  const [phone, setPhone] = useState(existing?.phone || '');
  const [email, setEmail] = useState(existing?.email || '');
  const [address, setAddress] = useState(existing?.address || '');
  const [notes, setNotes] = useState(existing?.notes || '');
  const [tags, setTags] = useState(existing?.tags.join(', ') || '');
  const [loading, setLoading] = useState(false);

  if (!existing) {
    return (
      <Screen>
        <Button title="Back" onPress={() => router.back()} />
      </Screen>
    );
  }

  const save = async () => {
    try {
      setLoading(true);
      await upsertCustomer({
        id: existing.id,
        name,
        phone,
        email,
        address,
        notes,
        tags: tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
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
      <TextField label="Name" value={name} onChangeText={setName} />
      <TextField label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" />
      <TextField label="Address" value={address} onChangeText={setAddress} />
      <TextField label="Notes" value={notes} onChangeText={setNotes} multiline style={{ minHeight: 90, textAlignVertical: 'top' }} />
      <TextField label="Tags" value={tags} onChangeText={setTags} />
      <Button title="Save changes" onPress={save} loading={loading} fullWidth />
    </Screen>
  );
}
