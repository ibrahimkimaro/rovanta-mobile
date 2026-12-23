import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { RovantaSpacing } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useAuthStore } from '@/store/auth-store';

const myRydeLogo = require('../../assets/images/myrydelink-logo.png');

export default function EntryGateScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const hasSeenOnboarding = useAuthStore((s) => s.hasSeenOnboarding);
  const accessToken = useAuthStore((s) => s.accessToken);
  const biometricUnlocked = useAuthStore((s) => s.biometricUnlocked);

  if (!isHydrated) {
    return (
      <LinearGradient colors={[...colors.gradientHero]} style={styles.container}>
        <Animated.View entering={FadeIn.duration(350)} style={styles.center}>
          <Image source={myRydeLogo} style={styles.logo} resizeMode="contain" />
          <Text style={[styles.brand, { color: colors.textPrimary }]}>MyRydeLink</Text>
          <View style={styles.spinnerWrap}>
            <ActivityIndicator size="small" color={colors.accent} />
          </View>
        </Animated.View>
      </LinearGradient>
    );
  }

  if (!hasSeenOnboarding) {
    return <Redirect href="/onboarding" />;
  }

  if (accessToken && biometricUnlocked) {
    return <Redirect href="/(app)/home" />;
  }

  return <Redirect href="/(auth)/login" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
  },
  logo: {
    width: 96,
    height: 96,
    borderRadius: 24,
    marginBottom: RovantaSpacing.md,
  },
  brand: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 3,
  },
  spinnerWrap: {
    marginTop: RovantaSpacing.lg,
  },
});
