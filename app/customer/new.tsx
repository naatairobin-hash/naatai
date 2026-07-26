import React, { useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/store/AppProvider';

export default function NewCustomerScreen() {
  const { upsertCustomer } = useApp();
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState('residential');
  const [loading, setLoading] = useState(false);

  const save = async () => {
    if (!name.trim()) {
      Alert.alert('Name required');
      return;
    }
    try {
      setLoading(true);
      const c = await upsertCustomer({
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
      router.replace(`/customer/${c.id}`);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <TextField label="Name" value={name} onChangeText={setName} placeholder="Customer or business name" />
      <TextField label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <TextField label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <TextField label="Address" value={address} onChangeText={setAddress} />
      <TextField label="Notes" value={notes} onChangeText={setNotes} multiline style={{ minHeight: 90, textAlignVertical: 'top' }} />
      <TextField label="Tags (comma-separated)" value={tags} onChangeText={setTags} placeholder="residential, vip" />
      <Button title="Save customer" onPress={save} loading={loading} fullWidth />
    </Screen>
  );
}
