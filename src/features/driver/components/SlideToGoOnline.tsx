import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { RovantaRadius } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useTranslation } from '@/i18n/useTranslation';

interface SlideToGoOnlineProps {
  isOnline: boolean;
  loading?: boolean;
  onSlideComplete: () => void;
}

const THUMB_SIZE = 48;
const PADDING = 5;

export function SlideToGoOnline({
  isOnline,
  loading = false,
  onSlideComplete,
}: SlideToGoOnlineProps): React.ReactElement {
  const { colors, isDark } = useRovantaTheme();
  const { t } = useTranslation();
  const maxSlideSV = useSharedValue(220);
  const translateX = useSharedValue(0);

  const pan = Gesture.Pan()
    .enabled(!loading)
    .onUpdate((e) => {
      const limit = maxSlideSV.value;
      translateX.value = Math.max(0, Math.min(limit, e.translationX));
    })
    .onEnd(() => {
      const limit = maxSlideSV.value;
      if (translateX.value >= limit * 0.55) {
        runOnJS(onSlideComplete)();
      }
      translateX.value = withSpring(0, { damping: 18, stiffness: 240 });
    });

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const labelStyle = useAnimatedStyle(() => {
    const limit = Math.max(1, maxSlideSV.value);
    return {
      opacity: Math.max(0.25, 1 - translateX.value / (limit * 0.85)),
    };
  });

  const handleLayout = (e: LayoutChangeEvent): void => {
    const width = e.nativeEvent.layout.width;
    const computed = Math.max(40, width - THUMB_SIZE - PADDING * 2);
    maxSlideSV.value = computed;
  };

  // Soft Neumorphic palette (extruded outer shadow + recessed inner groove + embossed thumb)
  const outerBg = isOnline
    ? isDark
      ? '#0D3B2E'
      : '#D1FAE5'
    : isDark
      ? '#1A1B1F'
      : '#E9ECF0';

  const topHighlight = isOnline
    ? isDark
      ? 'rgba(52, 211, 153, 0.25)'
      : 'rgba(255, 255, 255, 0.85)'
    : isDark
      ? 'rgba(255, 255, 255, 0.08)'
      : 'rgba(255, 255, 255, 0.92)';

  const bottomEdge = isOnline
    ? isDark
      ? 'rgba(0, 0, 0, 0.55)'
      : 'rgba(5, 150, 105, 0.22)'
    : isDark
      ? 'rgba(0, 0, 0, 0.65)'
      : 'rgba(15, 23, 42, 0.14)';

  const thumbBg = isOnline ? '#10B981' : isDark ? '#26272D' : '#F4F6F9';
  const thumbIconColor = isOnline ? '#FFFFFF' : colors.textPrimary;
  const labelColor = isOnline
    ? isDark
      ? '#A7F3D0'
      : '#065F46'
    : colors.textSecondary;

  return (
    <View
      style={[
        styles.outerShadow,
        {
          shadowColor: isDark ? '#000000' : '#94A3B8',
          opacity: loading ? 0.78 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.track,
          {
            backgroundColor: outerBg,
            borderTopColor: topHighlight,
            borderLeftColor: topHighlight,
            borderBottomColor: bottomEdge,
            borderRightColor: bottomEdge,
          },
        ]}
      >
        <Animated.View
          onLayout={handleLayout}
          style={[styles.labelWrap, labelStyle]}
          pointerEvents="none"
        >
          {loading ? (
            <ActivityIndicator size="small" color={labelColor} />
          ) : (
            <Text style={[styles.label, { color: labelColor }]}>
              {isOnline ? `${t('online')} · ${t('driver_slide_offline')}` : t('driver_slide_online')}
            </Text>
          )}
        </Animated.View>

        <GestureDetector gesture={pan}>
          <Animated.View
            style={[
              styles.thumb,
              {
                backgroundColor: thumbBg,
                borderTopColor: isDark ? 'rgba(255,255,255,0.16)' : '#FFFFFF',
                borderLeftColor: isDark ? 'rgba(255,255,255,0.12)' : '#FFFFFF',
                borderBottomColor: isDark ? 'rgba(0,0,0,0.6)' : 'rgba(15,23,42,0.15)',
                borderRightColor: isDark ? 'rgba(0,0,0,0.5)' : 'rgba(15,23,42,0.12)',
                shadowColor: isDark ? '#000000' : '#64748B',
              },
              thumbStyle,
            ]}
          >
            <Ionicons
              name={isOnline ? 'power' : 'chevron-forward'}
              size={21}
              color={thumbIconColor}
            />
          </Animated.View>
        </GestureDetector>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerShadow: {
    borderRadius: RovantaRadius.pill,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 10,
    marginBottom: 18
  },
  track: {
    height: THUMB_SIZE + PADDING * 2,
    borderRadius: RovantaRadius.pill,
    padding: PADDING,
    justifyContent: 'center',
    borderWidth: 1.2,
  },
  labelWrap: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 32,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.32,
    shadowRadius: 6,
    elevation: 6,
  },
});
