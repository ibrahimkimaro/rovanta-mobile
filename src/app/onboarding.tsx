import React, { useCallback } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandButton } from '@/components/ui/BrandButton';
import { ThemeToggleButton } from '@/components/ui/ThemeToggleButton';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { OnboardingSlide } from '@/features/onboarding/components/OnboardingSlide';
import type { OnboardingSlideItem } from '@/features/onboarding/data/slides';
import { useOnboarding } from '@/features/onboarding/hooks/useOnboarding';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

const rovantaLogo = require('../../assets/images/rovanta-logo.png');

export default function OnboardingScreen(): React.ReactElement {
  const { width } = useWindowDimensions();
  const { colors } = useRovantaTheme();
  const {
    slides,
    listRef,
    activeIndex,
    isLastSlide,
    isCompleting,
    onViewableItemsChanged,
    viewabilityConfig,
    handleNext,
    handleSkip,
    handleGoToSignIn,
  } = useOnboarding();

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<OnboardingSlideItem>) => (
      <OnboardingSlide item={item} width={width} />
    ),
    [width]
  );

  const keyExtractor = useCallback((item: OnboardingSlideItem) => item.id, []);

  return (
    <LinearGradient colors={[...colors.gradientHero]} style={styles.root}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Image source={rovantaLogo} style={styles.logo} resizeMode="contain" />
            <Text style={[styles.brandName, { color: colors.textPrimary }]}>MyRydeLink</Text>
          </View>
          <View style={styles.headerActions}>
            {!isLastSlide ? (
              <Pressable onPress={handleSkip} hitSlop={12} disabled={isCompleting}>
                <Text style={[styles.skipText, { color: colors.textSecondary }]}>Skip</Text>
              </Pressable>
            ) : null}
            <ThemeToggleButton />
          </View>
        </View>

        <FlatList
          ref={listRef}
          data={slides}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
        />

        <View style={styles.footer}>
          <View style={styles.dotsRow}>
            {slides.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <View
                  key={slide.id}
                  style={[
                    styles.dot,
                    active
                      ? [styles.dotActive, { backgroundColor: colors.accent }]
                      : [styles.dotInactive, { backgroundColor: colors.border }],
                  ]}
                />
              );
            })}
          </View>

          <BrandButton
            label={isLastSlide ? 'Create Account' : 'Continue'}
            icon={isLastSlide ? 'arrow-forward' : 'chevron-forward'}
            onPress={handleNext}
            loading={isCompleting}
          />

          <Pressable onPress={handleGoToSignIn} disabled={isCompleting} style={styles.signInLink}>
            <Text style={[styles.signInMuted, { color: colors.textSecondary }]}>
              Already have an account?{' '}
            </Text>
            <Text style={[styles.signInAccent, { color: colors.accent }]}>Sign In</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: RovantaSpacing.lg,
    paddingTop: RovantaSpacing.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 34,
    height: 34,
    borderRadius: 9,
  },
  brandName: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 1.6,
  },
  skipText: {
    ...RovantaTypography.label,
  },
  footer: {
    paddingHorizontal: RovantaSpacing.lg,
    paddingBottom: RovantaSpacing.lg,
    gap: RovantaSpacing.md,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 4,
  },
  dot: {
    height: 7,
    borderRadius: RovantaRadius.pill,
  },
  dotActive: {
    width: 28,
  },
  dotInactive: {
    width: 7,
  },
  signInLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  signInMuted: {
    ...RovantaTypography.body,
    fontSize: 14,
  },
  signInAccent: {
    ...RovantaTypography.label,
    fontSize: 14,
  },
});
