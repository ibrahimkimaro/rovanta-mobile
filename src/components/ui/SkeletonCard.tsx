import React, { useEffect } from 'react';
import { StyleSheet, View, type DimensionValue } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { RovantaRadius, RovantaSpacing } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

interface SkeletonBlockProps {
  width: DimensionValue;
  height: number;
  borderRadius?: number;
}

export function SkeletonBlock({
  width,
  height,
  borderRadius = 8,
}: SkeletonBlockProps): React.ReactElement {
  const { isDark } = useRovantaTheme();
  const opacity = useSharedValue(0.35);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.85, { duration: 700 }),
        withTiming(0.35, { duration: 700 })
      ),
      -1,
      false
    );
  }, [opacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(10, 10, 10, 0.08)',
        },
        animStyle,
      ]}
    />
  );
}

export function ListSkeleton({ count = 4 }: { count?: number }): React.ReactElement {
  const { colors } = useRovantaTheme();
  const rows = Array.from({ length: count }, (_, i) => i);

  return (
    <View style={styles.list}>
      {rows.map((idx) => (
        <View
          key={idx}
          style={[
            styles.card,
            { backgroundColor: colors.bgCard, borderColor: colors.border },
          ]}
        >
          <SkeletonBlock width={46} height={46} borderRadius={RovantaRadius.sm} />
          <View style={styles.lines}>
            <SkeletonBlock width="62%" height={14} />
            <SkeletonBlock width="42%" height={11} />
            <SkeletonBlock width="30%" height={12} />
          </View>
          <SkeletonBlock width={54} height={24} borderRadius={RovantaRadius.pill} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
    paddingHorizontal: RovantaSpacing.lg,
    paddingTop: RovantaSpacing.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: RovantaSpacing.md,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
    gap: 12,
  },
  lines: {
    flex: 1,
    gap: 7,
  },
});
