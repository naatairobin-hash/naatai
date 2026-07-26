import React, { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { ListRow } from '@/components/ui/ListRow';
import { useApp } from '@/store/AppProvider';
import { colors, fonts, spacing } from '@/lib/theme';

export default function TemplatesScreen() {
  const { state, upsertTemplate, deleteTemplate, isPro } = useApp();
  const router = useRouter();
  const [name, setName] = useState('');

  const create = async () => {
    if (!isPro) {
      router.push('/paywall');
      return;
    }
    if (!name.trim()) {
      Alert.alert('Name required');
      return;
    }
    await upsertTemplate({
      name,
      line_items: [
        {
          description: 'Labor',
          type: 'labor',
          qty: 1,
          unit_cost: state.business?.default_labor_rate || 95,
          markup_pct: 0,
          taxable: false,
          sort_order: 0,
        },
      ],
    });
    setName('');
  };

  return (
    <Screen>
      <Text style={styles.sub}>
        Templates speed up common jobs. {isPro ? 'Pro unlocked.' : 'Pro required to create new templates.'}
      </Text>
      <TextField label="New template name" value={name} onChangeText={setName} placeholder="Water heater install" />
      <Button title="Create template" onPress={create} fullWidth style={{ marginBottom: spacing.lg }} />
      {state.templates.map((t) => (
        <ListRow
          key={t.id}
          title={t.name}
          subtitle={`${t.line_items.length} line items`}
          onPress={() => router.push(`/estimate/new?templateId=${t.id}`)}
          right={
            <Button
              title="Del"
              variant="ghost"
              onPress={() =>
                Alert.alert('Delete template?', t.name, [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive', onPress: () => deleteTemplate(t.id) },
                ])
              }
            />
          }
        />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  sub: {
    fontFamily: fonts.body,
    color: colors.inkMuted,
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
});
