import React, { useEffect, useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { MyRydeSplashView } from '@/components/ui/MyRydeSplashView';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import { ThemeTransitionOverlay } from '@/components/ui/ThemeTransitionOverlay';
import { GlobalRealtimeBridge } from '@/features/chat/components/GlobalRealtimeBridge';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { queryClient, wireNetworkManager } from '@/lib/query-client';
import { useAuthStore } from '@/store/auth-store';
import { useLanguageStore } from '@/store/language-store';
import { useThemeStore } from '@/store/theme-store';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout(): React.ReactElement {
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  const isAuthHydrated = useAuthStore((s) => s.isHydrated);
  const hydrateTheme = useThemeStore((s) => s.hydrateTheme);
  const hydrateLanguage = useLanguageStore((s) => s.hydrateLanguage);
  const { colors, isDark } = useRovantaTheme();
  const [minSplashElapsed, setMinSplashElapsed] = useState(false);

  useEffect(() => {
    void SplashScreen.hideAsync();
    const timer = setTimeout(() => setMinSplashElapsed(true), 850);
    wireNetworkManager();
    void hydrateTheme();
    void hydrateLanguage();
    void hydrateAuth();
    return () => clearTimeout(timer);
  }, [hydrateAuth, hydrateLanguage, hydrateTheme]);

  const showLaunchSplash = !isAuthHydrated || !minSplashElapsed;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bgPrimary }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ErrorBoundary>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            <OfflineBanner />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.bgPrimary },
                animation: 'fade',
              }}
            >
              <Stack.Screen name="index" />
              <Stack.Screen name="onboarding" />
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="(app)" />
              <Stack.Screen
                name="settings/profile"
                options={{ animation: 'slide_from_right' }}
              />
              <Stack.Screen
                name="settings/kyc"
                options={{ animation: 'slide_from_right' }}
              />
              <Stack.Screen
                name="settings/security"
                options={{ animation: 'slide_from_right' }}
              />
              <Stack.Screen
                name="settings/preferences"
                options={{ animation: 'slide_from_right' }}
              />
              <Stack.Screen
                name="settings/help"
                options={{ animation: 'slide_from_right' }}
              />
              <Stack.Screen
                name="settings/about"
                options={{ animation: 'slide_from_right' }}
              />
              <Stack.Screen
                name="owner/vehicle-form"
                options={{ animation: 'slide_from_right' }}
              />
              <Stack.Screen
                name="renter/vehicle-detail"
                options={{ animation: 'slide_from_right' }}
              />
              <Stack.Screen
                name="renter/hire-driver"
                options={{ animation: 'slide_from_right' }}
              />
              <Stack.Screen
                name="chat/thread"
                options={{ animation: 'slide_from_right' }}
              />
              <Stack.Screen
                name="chat/call"
                options={{ animation: 'fade' }}
              />
              <Stack.Screen
                name="map/nearby"
                options={{ animation: 'slide_from_bottom' }}
              />
              <Stack.Screen
                name="notifications"
                options={{ animation: 'slide_from_right' }}
              />
              <Stack.Screen
                name="ai"
                options={{ animation: 'slide_from_bottom' }}
              />
              <Stack.Screen
                name="finance/payments"
                options={{ animation: 'slide_from_right' }}
              />
              <Stack.Screen
                name="finance/agreements"
                options={{ animation: 'slide_from_right' }}
              />
              <Stack.Screen
                name="bookings/[id]"
                options={{ animation: 'slide_from_right' }}
              />
            </Stack>
            <GlobalRealtimeBridge />
            {showLaunchSplash ? <MyRydeSplashView overlay /> : null}
            <ThemeTransitionOverlay />
          </ErrorBoundary>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
