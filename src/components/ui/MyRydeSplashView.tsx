import React, { useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

const rideFlareLogoLight = require('../../../assets/images/rideflare-logo.png');
const rideFlareLogoDark = require('../../../assets/images/rideflare-logo-dark.png');

interface MyRydeSplashViewProps {
  overlay?: boolean;
}

export function MyRydeSplashView({ overlay = false }: MyRydeSplashViewProps): React.ReactElement {
  const { isDark } = useRovantaTheme();
  const insets = useSafeAreaInsets();
  const progress = useSharedValue(0.18);
  const haloScale = useSharedValue(0.96);

  useEffect(() => {
    progress.value = withRepeat(
      withSequence(
        withTiming(0.92, { duration: 1100, easing: Easing.inOut(Easing.cubic) }),
        withTiming(0.24, { duration: 900, easing: Easing.inOut(Easing.cubic) })
      ),
      -1,
      false
    );
    haloScale.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: 1600, easing: Easing.inOut(Easing.quad) }),
        withTiming(0.96, { duration: 1600, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );
  }, [haloScale, progress]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${Math.round(progress.value * 100)}%`,
  }));

  const haloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: haloScale.value }],
  }));

  const bgGradient: readonly [string, string, string] = isDark
    ? ['#08090C', '#101217', '#08090C']
    : ['#FAF9F6', '#FFFFFF', '#F5F4F0'];

  const flareColor = isDark ? '#F4562A' : '#E84D25';
  const mutedCaptionColor = isDark ? 'rgba(161, 161, 170, 0.85)' : '#64748B';

  return (
    <Animated.View
      entering={FadeIn.duration(220)}
      exiting={FadeOut.duration(280)}
      style={[styles.wrapper, overlay && styles.overlay]}
    >
      <LinearGradient colors={bgGradient} style={styles.container}>
        {/* Ambient Flare Glow */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ambientHalo,
            {
              backgroundColor: isDark
                ? 'rgba(244, 86, 42, 0.11)'
                : 'rgba(232, 77, 37, 0.07)',
            },
            haloStyle,
          ]}
        />

        {/* Center RideFlare Full Lockup */}
        <Animated.View entering={FadeInDown.duration(420)} style={styles.centerBlock}>
          <Image
            source={isDark ? rideFlareLogoDark : rideFlareLogoLight}
            style={styles.logoLockup}
            resizeMode="contain"
            accessibilityLabel="RideFlare — Community · Vehicles · Drivers · Renters"
          />
        </Animated.View>

        {/* Bottom Mobility Pill & Flare Progress Bar */}
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom + 20, 34) }]}>
          <View
            style={[
              styles.progressTrack,
              {
                backgroundColor: isDark
                  ? 'rgba(255, 255, 255, 0.10)'
                  : 'rgba(20, 22, 24, 0.10)',
              },
            ]}
          >
            <Animated.View
              style={[
                styles.progressFill,
                { backgroundColor: flareColor },
                barStyle,
              ]}
            />
          </View>

          <Text style={[styles.regionCaption, { color: mutedCaptionColor }]}>
            TANZANIA MOBILITY COMMUNITY
          </Text>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    zIndex: 999,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  ambientHalo: {
    position: 'absolute',
    width: 310,
    height: 310,
    borderRadius: 155,
  },
  centerBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  logoLockup: {
    width: 276,
    height: 86,
  },
  footer: {
    position: 'absolute',
    left: 28,
    right: 28,
    bottom: 0,
    alignItems: 'center',
    gap: 10,
  },
  progressTrack: {
    width: 132,
    height: 3.5,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  regionCaption: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 2.0,
  },
});
