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

const myRydeMark = require('../../../assets/images/myrydelink-mark.png');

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
    ? ['#050811', '#0A1428', '#060912']
    : ['#F5F9FF', '#FFFFFF', '#EEF5FF'];

  const primaryWordColor = isDark ? '#FFFFFF' : '#041B4D';
  const rydeWordColor = isDark ? '#2190FF' : '#0068FF';
  const taglineColor = isDark ? '#CBD5E1' : '#1E3A6D';
  const mutedCaptionColor = isDark ? 'rgba(148, 163, 184, 0.82)' : '#64748B';
  const lineColor = isDark ? 'rgba(33, 144, 255, 0.55)' : 'rgba(0, 104, 255, 0.45)';

  return (
    <Animated.View
      entering={FadeIn.duration(220)}
      exiting={FadeOut.duration(280)}
      style={[styles.wrapper, overlay && styles.overlay]}
    >
      <LinearGradient colors={bgGradient} style={styles.container}>
        {/* Ambient Brand Glow */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ambientHalo,
            {
              backgroundColor: isDark
                ? 'rgba(24, 128, 255, 0.14)'
                : 'rgba(0, 104, 255, 0.08)',
            },
            haloStyle,
          ]}
        />

        {/* Center Brand Lockup */}
        <Animated.View entering={FadeInDown.duration(420)} style={styles.centerBlock}>
          <View
            style={[
              styles.emblemCard,
              {
                borderColor: isDark
                  ? 'rgba(255, 255, 255, 0.22)'
                  : 'rgba(4, 27, 77, 0.09)',
                shadowColor: isDark ? '#1D8BFF' : '#041B4D',
              },
            ]}
          >
            <Image
              source={myRydeMark}
              style={styles.emblemImage}
              resizeMode="contain"
              accessibilityLabel="MyRydeLink Emblem"
            />
          </View>

          <View style={styles.wordmarkWrap}>
            <Text style={styles.wordmark} accessibilityRole="header">
              <Text style={{ color: primaryWordColor }}>My</Text>
              <Text style={{ color: rydeWordColor }}>Ryde</Text>
              <Text style={{ color: primaryWordColor }}>Link</Text>
            </Text>

            <View style={styles.taglineRow}>
              <View style={[styles.taglineRule, { backgroundColor: lineColor }]} />
              <Text style={[styles.taglineText, { color: taglineColor }]}>
                Every Ride. One Connection.
              </Text>
              <View style={[styles.taglineRule, { backgroundColor: lineColor }]} />
            </View>
          </View>
        </Animated.View>

        {/* Bottom Mobility Pill & Smooth Progress Bar */}
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom + 20, 34) }]}>
          <View
            style={[
              styles.pillarsPill,
              {
                backgroundColor: isDark
                  ? 'rgba(255, 255, 255, 0.06)'
                  : 'rgba(4, 27, 77, 0.05)',
                borderColor: isDark
                  ? 'rgba(255, 255, 255, 0.12)'
                  : 'rgba(4, 27, 77, 0.10)',
              },
            ]}
          >
            <Text style={[styles.pillarsText, { color: isDark ? '#E2E8F0' : '#0F295C' }]}>
              DRIVE <Text style={{ color: rydeWordColor }}>•</Text> RIDE{' '}
              <Text style={{ color: rydeWordColor }}>•</Text> RENT
            </Text>
          </View>

          <View
            style={[
              styles.progressTrack,
              {
                backgroundColor: isDark
                  ? 'rgba(255, 255, 255, 0.10)'
                  : 'rgba(4, 27, 77, 0.10)',
              },
            ]}
          >
            <Animated.View
              style={[
                styles.progressFill,
                { backgroundColor: rydeWordColor },
                barStyle,
              ]}
            />
          </View>

          <Text style={[styles.regionCaption, { color: mutedCaptionColor }]}>
            TANZANIA MOBILITY &amp; FLEET NETWORK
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
    width: 300,
    height: 300,
    borderRadius: 150,
  },
  centerBlock: {
    alignItems: 'center',
  },
  emblemCard: {
    width: 156,
    height: 88,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 10,
  },
  emblemImage: {
    width: 122,
    height: 48,
  },
  wordmarkWrap: {
    alignItems: 'center',
    marginTop: 22,
  },
  wordmark: {
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: -0.7,
    lineHeight: 42,
  },
  taglineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  taglineRule: {
    width: 24,
    height: 2,
    borderRadius: 2,
  },
  taglineText: {
    fontSize: 13,
    fontWeight: '600',
    fontStyle: 'italic',
    letterSpacing: 0.2,
  },
  footer: {
    position: 'absolute',
    left: 28,
    right: 28,
    bottom: 0,
    alignItems: 'center',
    gap: 12,
  },
  pillarsPill: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  pillarsText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 2.2,
  },
  progressTrack: {
    width: 128,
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
    letterSpacing: 1.8,
  },
});
