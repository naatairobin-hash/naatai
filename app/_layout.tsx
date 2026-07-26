import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import {
  useFonts,
  IBMPlexSans_400Regular,
  IBMPlexSans_500Medium,
  IBMPlexSans_600SemiBold,
  IBMPlexSans_700Bold,
} from '@expo-google-fonts/ibm-plex-sans';
import {
  BarlowCondensed_600SemiBold,
  BarlowCondensed_700Bold,
} from '@expo-google-fonts/barlow-condensed';
import * as SplashScreen from 'expo-splash-screen';
import { AppProvider, useApp } from '@/store/AppProvider';
import { colors } from '@/lib/theme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function AuthGate({ children }: { children: React.ReactNode }) {
  const { ready, state } = useApp();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    const root = segments[0];
    const inAuth = root === '(auth)';
    const onOnboarding = segments.join('/').includes('onboarding');
    const signedIn = !!state.session;
    const onboarded = !!state.business?.onboarding_completed;

    if (!signedIn && !inAuth) {
      router.replace('/(auth)/login');
      return;
    }
    if (signedIn && !onboarded && !onOnboarding) {
      router.replace('/(auth)/onboarding');
      return;
    }
    if (signedIn && onboarded && inAuth) {
      router.replace('/(tabs)');
    }
  }, [ready, state.session, state.business, segments, router]);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
    IBMPlexSans_600SemiBold,
    IBMPlexSans_700Bold,
    BarlowCondensed_600SemiBold,
    BarlowCondensed_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync().catch(() => undefined);
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <AppProvider>
      <AuthGate>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="customer/[id]" options={{ headerShown: true, title: 'Customer' }} />
          <Stack.Screen name="customer/new" options={{ headerShown: true, title: 'New customer', presentation: 'modal' }} />
          <Stack.Screen name="customer/edit/[id]" options={{ headerShown: true, title: 'Edit customer' }} />
          <Stack.Screen name="estimate/[id]" options={{ headerShown: true, title: 'Estimate' }} />
          <Stack.Screen name="estimate/new" options={{ headerShown: true, title: 'New estimate', presentation: 'modal' }} />
          <Stack.Screen name="estimate/edit/[id]" options={{ headerShown: true, title: 'Edit estimate' }} />
          <Stack.Screen name="job/[id]" options={{ headerShown: true, title: 'Job' }} />
          <Stack.Screen name="job/new" options={{ headerShown: true, title: 'New job', presentation: 'modal' }} />
          <Stack.Screen name="invoice/[id]" options={{ headerShown: true, title: 'Invoice' }} />
          <Stack.Screen name="estimates/index" options={{ headerShown: true, title: 'Estimates' }} />
          <Stack.Screen name="templates/index" options={{ headerShown: true, title: 'Templates' }} />
          <Stack.Screen name="settings/index" options={{ headerShown: true, title: 'Settings' }} />
          <Stack.Screen name="settings/business" options={{ headerShown: true, title: 'Business profile' }} />
          <Stack.Screen name="reports" options={{ headerShown: true, title: 'Sales report' }} />
          <Stack.Screen name="paywall" options={{ headerShown: true, title: 'Upgrade to Pro', presentation: 'modal' }} />
          <Stack.Screen name="activity" options={{ headerShown: true, title: 'Activity' }} />
        </Stack>
      </AuthGate>
    </AppProvider>
  );
}
