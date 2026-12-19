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

export function ThemeTransitionOverlay(): React.ReactElement | null {
  const transitionTick = useThemeStore((s) => s.transitionTick);
  const transitionTarget = useThemeStore((s) => s.transitionTarget);
  const { t } = useTranslation();

  const [visible, setVisible] = useState(false);
  const opacity = useSharedValue(0);
  const orbScale = useSharedValue(0.6);

  useEffect(() => {
    if (transitionTick === 0 || !transitionTarget) return;
    setVisible(true);
    opacity.value = withSequence(
      withTiming(1, { duration: 150, easing: Easing.out(Easing.cubic) }),
      withTiming(1, { duration: 140 }),
      withTiming(0, { duration: 220, easing: Easing.in(Easing.cubic) }, (finished) => {
        if (finished) {
          runOnJS(setVisible)(false);
        }
      })
    );
    orbScale.value = withSequence(
      withTiming(0.7, { duration: 10 }),
      withTiming(1.06, { duration: 200, easing: Easing.out(Easing.back(1.6)) }),
      withTiming(0.95, { duration: 240 })
    );
  }, [transitionTick, transitionTarget, opacity, orbScale]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ scale: orbScale.value }],
  }));

  if (!visible || !transitionTarget) return null;

  const toDark = transitionTarget === 'dark';

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.overlay,
        { backgroundColor: toDark ? 'rgba(9, 9, 11, 0.72)' : 'rgba(255, 255, 255, 0.72)' },
        backdropStyle,
      ]}
    >
      <Animated.View
        style={[
          styles.badge,
          {
            backgroundColor: toDark ? '#141418' : '#FFFFFF',
            borderColor: toDark ? 'rgba(255,255,255,0.16)' : 'rgba(10,10,10,0.12)',
          },
          pillStyle,
        ]}
      >
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: toDark ? 'rgba(251,191,36,0.14)' : 'rgba(24,24,27,0.08)' },
          ]}
        >
          <Ionicons
            name={toDark ? 'moon' : 'sunny'}
            size={28}
            color={toDark ? '#FBBF24' : '#F59E0B'}
          />
        </View>
        <Text style={[styles.label, { color: toDark ? '#FFFFFF' : '#09090B' }]}>
          {toDark ? t('theme_dark_mode') : t('theme_light_mode')}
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
    paddingHorizontal: 24,
    paddingVertical: 18,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 12,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
