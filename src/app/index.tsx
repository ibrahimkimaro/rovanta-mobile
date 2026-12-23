import React from 'react';
import { Redirect } from 'expo-router';
import { MyRydeSplashView } from '@/components/ui/MyRydeSplashView';
import { useAuthStore } from '@/store/auth-store';

export default function EntryGateScreen(): React.ReactElement {
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const hasSeenOnboarding = useAuthStore((s) => s.hasSeenOnboarding);
  const accessToken = useAuthStore((s) => s.accessToken);
  const biometricUnlocked = useAuthStore((s) => s.biometricUnlocked);

  if (!isHydrated) {
    return <MyRydeSplashView />;
  }

  if (!hasSeenOnboarding) {
    return <Redirect href="/onboarding" />;
  }

  if (accessToken && biometricUnlocked) {
    return <Redirect href="/(app)/home" />;
  }

  return <Redirect href="/(auth)/login" />;
}
