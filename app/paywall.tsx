import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/store/AppProvider';
import { colors, fonts, radii, spacing } from '@/lib/theme';

export default function PaywallScreen() {
  const { isPro, upgradeToPro, setPlan, activeJobsThisMonth } = useApp();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <Screen>
      <Text style={styles.brand}>JobForge Pro</Text>
      <Text style={styles.title}>Unlimited jobs. Branded PDFs. Templates unlocked.</Text>
      <Text style={styles.sub}>
        Free includes 5 active jobs/month and watermarked PDFs. You&apos;ve used {activeJobsThisMonth} this month.
      </Text>

      <View style={styles.card}>
        <Text style={styles.price}>$39/mo</Text>
        <Text style={styles.alt}>or $349/year</Text>
        {[
          'Unlimited jobs',
          'Branded PDFs (no watermark)',
          'Estimate templates',
          'Priority support (email)',
        ].map((f) => (
          <Text key={f} style={styles.feature}>
            ✓ {f}
          </Text>
        ))}
      </View>

      {isPro ? (
        <>
          <Text style={styles.active}>You&apos;re on Pro</Text>
          <Button
            title="Manage / downgrade to Free"
            variant="secondary"
            fullWidth
            onPress={async () => {
              await setPlan('free');
              router.back();
            }}
          />
        </>
      ) : (
        <Button
          title="Upgrade with Stripe (demo)"
          onPress={async () => {
            setLoading(true);
            await upgradeToPro();
            setLoading(false);
            router.back();
          }}
          loading={loading}
          fullWidth
        />
      )}
      <Text style={styles.hint}>
        Production: this button opens Stripe Checkout for price_pro_monthly. Customer Portal manages cancellations.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: {
    fontFamily: fonts.display,
    fontSize: 40,
    color: colors.primary,
  },
  title: {
    fontFamily: fonts.bodyBold,
    fontSize: 20,
    color: colors.ink,
    marginTop: spacing.sm,
    lineHeight: 28,
  },
  sub: {
    fontFamily: fonts.body,
    color: colors.inkMuted,
    marginTop: spacing.md,
    marginBottom: spacing.xl,
    lineHeight: 22,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    marginBottom: spacing.xl,
  },
  price: { fontFamily: fonts.display, fontSize: 44, color: colors.accent },
  alt: { fontFamily: fonts.body, color: colors.inkMuted, marginBottom: spacing.lg },
  feature: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
    marginBottom: 8,
  },
  active: {
    fontFamily: fonts.bodySemi,
    color: colors.success,
    marginBottom: spacing.md,
    fontSize: 16,
  },
  hint: {
    marginTop: spacing.lg,
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.inkSoft,
    lineHeight: 18,
  },
});
