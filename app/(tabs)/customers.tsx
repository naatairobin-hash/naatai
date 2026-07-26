import React, { useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { ListRow } from '@/components/ui/ListRow';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/store/AppProvider';
import { colors, fonts, spacing } from '@/lib/theme';

export default function CustomersScreen() {
  const { state } = useApp();
  const router = useRouter();
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return state.customers;
    return state.customers.filter((c) =>
      [c.name, c.phone, c.email, c.address, c.tags.join(' ')]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(query))
    );
  }, [q, state.customers]);

  return (
    <Screen>
      <Text style={styles.title}>Customers</Text>
      <TextField
        placeholder="Search name, phone, address…"
        value={q}
        onChangeText={setQ}
        containerStyle={{ marginBottom: spacing.md }}
      />
      <Button title="Add customer" onPress={() => router.push('/customer/new')} fullWidth style={{ marginBottom: spacing.lg }} />
      {filtered.length === 0 ? (
        <EmptyState
          title="No customers yet"
          body="Add a customer before creating an estimate, or start blank and attach later."
          actionLabel="Add customer"
          onAction={() => router.push('/customer/new')}
        />
      ) : (
        filtered.map((c) => (
          <ListRow
            key={c.id}
            title={c.name}
            subtitle={[c.phone, c.address].filter(Boolean).join(' · ')}
            meta={c.tags.length ? c.tags.join(', ') : undefined}
            onPress={() => router.push(`/customer/${c.id}`)}
          />
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: fonts.display,
    fontSize: 36,
    color: colors.ink,
    marginBottom: spacing.md,
  },
});
