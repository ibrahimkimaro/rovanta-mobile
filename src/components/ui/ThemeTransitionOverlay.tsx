import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTranslation } from '@/i18n/useTranslation';
import { useThemeStore } from '@/store/theme-store';

/**
 * Eye-Adaptive Theme Transition:
 * 1. Gently fades in a soft mid-tone veil (260ms) BEFORE colors flip — zero harsh white/black flash.
 * 2. Commits the new Light/Dark palette cleanly underneath the veil.
 * 3. Slowly dissolves the veil over 520ms so the user's eyes adapt comfortably.
 */
export function ThemeTransitionOverlay(): React.ReactElement | null {
  const transitionTick = useThemeStore((s) => s.transitionTick);
  const pendingMode = useThemeStore((s) => s.pendingMode);
  const commitPendingMode = useThemeStore((s) => s.commitPendingMode);
  const { t } = useTranslation();

  const [visible, setVisible] = useState(false);
  const [targetDark, setTargetDark] = useState(true);
  const veilOpacity = useSharedValue(0);
  const badgeScale = useSharedValue(0.88);
  const badgeOpacity = useSharedValue(0);

  useEffect(() => {
    if (transitionTick === 0 || !pendingMode) return;
    const goingDark = pendingMode === 'dark';
    setTargetDark(goingDark);
    setVisible(true);

    // Stage 1 (260ms): Soft neutral veil fades in gently
    // Stage 2 (at 260ms): Commit theme underneath while veil shields eyes
    // Stage 3 (520ms): Slow eye-adaptive dissolve revealing new palette
    veilOpacity.value = withSequence(
      withTiming(
        0.96,
        { duration: 260, easing: Easing.bezier(0.4, 0, 0.2, 1) },
        (done) => {
          if (done) {
            runOnJS(commitPendingMode)();
          }
        }
      ),
      withTiming(0.96, { duration: 120 }),
      withTiming(
        0,
        { duration: 520, easing: Easing.bezier(0.22, 1, 0.36, 1) },
        (finished) => {
          if (finished) {
            runOnJS(setVisible)(false);
          }
        }
      )
    );

    badgeOpacity.value = withSequence(
      withTiming(1, { duration: 240, easing: Easing.out(Easing.cubic) }),
      withTiming(1, { duration: 160 }),
      withTiming(0, { duration: 360, easing: Easing.in(Easing.cubic) })
    );

    badgeScale.value = withSequence(
      withTiming(0.88, { duration: 10 }),
      withTiming(1, { duration: 280, easing: Easing.out(Easing.cubic) }),
      withTiming(0.96, { duration: 480 })
    );
  }, [transitionTick, pendingMode, commitPendingMode, veilOpacity, badgeOpacity, badgeScale]);

  const veilStyle = useAnimatedStyle(() => ({
    opacity: veilOpacity.value,
  }));

  const badgeStyle = useAnimatedStyle(() => ({
    opacity: badgeOpacity.value,
    transform: [{ scale: badgeScale.value }],
  }));

  if (!visible) return null;

  // Soft mid-tone adaptive veil prevents harsh high-contrast shock to the eyes
  const adaptiveVeilColor = targetDark ? '#1A1A20' : '#E7E7EC';

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.overlay, { backgroundColor: adaptiveVeilColor }, veilStyle]}
    >
      <Animated.View
        style={[
          styles.badge,
          {
            backgroundColor: targetDark ? '#24242B' : '#F4F4F7',
            borderColor: targetDark ? 'rgba(255,255,255,0.12)' : 'rgba(10,10,10,0.08)',
          },
          badgeStyle,
        ]}
      >
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: targetDark ? 'rgba(251,191,36,0.14)' : 'rgba(245,158,11,0.14)' },
          ]}
        >
          <Ionicons
            name={targetDark ? 'moon' : 'sunny'}
            size={26}
            color={targetDark ? '#FBBF24' : '#D97706'}
          />
        </View>
        <Text style={[styles.label, { color: targetDark ? '#F4F4F5' : '#18181B' }]}>
          {targetDark ? t('theme_dark_mode') : t('theme_light_mode')}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: 26,
    paddingVertical: 18,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 13.5,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});
