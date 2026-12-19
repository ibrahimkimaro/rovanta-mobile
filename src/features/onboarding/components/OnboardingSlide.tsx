import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import type { OnboardingSlideItem } from '../data/slides';

interface OnboardingSlideProps {
  item: OnboardingSlideItem;
  width: number;
}

export const OnboardingSlide = memo(function OnboardingSlide({
  item,
  width,
}: OnboardingSlideProps): React.ReactElement {
  const { colors, isDark } = useRovantaTheme();

  return (
    <View style={[styles.slide, { width }]}>
      <Animated.View entering={FadeInDown.duration(440)} style={styles.heroWrap}>
        <View
          style={[
            styles.outerRing,
            {
              borderColor: colors.accentBorder,
              backgroundColor: colors.accentMuted,
            },
          ]}
        >
          <LinearGradient
            colors={
              isDark
                ? ['rgba(255, 255, 255, 0.12)', 'rgba(22, 22, 26, 0.96)']
                : ['rgba(10, 10, 10, 0.06)', '#FFFFFF']
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.heroCircle, { borderColor: colors.border }]}
          >
            <Ionicons name={item.icon} size={60} color={colors.accent} />
          </LinearGradient>
          <View
            style={[
              styles.floatingBadge,
              { backgroundColor: colors.accent, borderColor: colors.bgPrimary },
            ]}
          >
            <Ionicons name={item.secondaryIcon} size={20} color={colors.accentOnPrimary} />
          </View>
        </View>
      </Animated.View>

      <View
        style={[
          styles.pill,
          { backgroundColor: colors.accentMuted, borderColor: colors.accentBorder },
        ]}
      >
        <View style={[styles.pillDot, { backgroundColor: colors.accent }]} />
        <Text style={[styles.pillText, { color: colors.accent }]}>{item.badge}</Text>
      </View>

      <Text style={[styles.title, { color: colors.textPrimary }]}>{item.title}</Text>
      <Text style={[styles.description, { color: colors.textSecondary }]}>{item.description}</Text>

      <View style={styles.highlightsRow}>
        {item.highlights.map((label) => (
          <View
            key={label}
            style={[
              styles.highlightChip,
              { backgroundColor: colors.bgElevated, borderColor: colors.border },
            ]}
          >
            <Ionicons name="checkmark-circle" size={14} color={colors.accent} />
            <Text style={[styles.highlightText, { color: colors.textPrimary }]}>{label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: RovantaSpacing.xl,
  },
  heroWrap: {
    marginBottom: RovantaSpacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerRing: {
    width: 164,
    height: 164,
    borderRadius: 82,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCircle: {
    width: 126,
    height: 126,
    borderRadius: 63,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingBadge: {
    position: 'absolute',
    right: 6,
    bottom: 8,
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RovantaRadius.pill,
    borderWidth: 1,
    marginBottom: RovantaSpacing.md,
  },
  pillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  title: {
    ...RovantaTypography.hero,
    fontSize: 26,
    lineHeight: 32,
    textAlign: 'center',
    marginBottom: RovantaSpacing.sm,
  },
  description: {
    ...RovantaTypography.body,
    textAlign: 'center',
    maxWidth: 320,
    marginBottom: RovantaSpacing.lg,
  },
  highlightsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  highlightChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RovantaRadius.pill,
    borderWidth: 1,
  },
  highlightText: {
    ...RovantaTypography.caption,
  },
});
