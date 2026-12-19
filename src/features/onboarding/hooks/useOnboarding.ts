import { useCallback, useRef, useState } from 'react';
import type { FlatList, FlatListProps } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/store/auth-store';
import { ONBOARDING_SLIDES, type OnboardingSlideItem } from '../data/slides';

export function useOnboarding() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);
  const listRef = useRef<FlatList<OnboardingSlideItem> | null>(null);
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);

  const isLastSlide = activeIndex === ONBOARDING_SLIDES.length - 1;

  const onViewableItemsChanged = useRef<
    NonNullable<FlatListProps<OnboardingSlideItem>['onViewableItemsChanged']>
  >(({ viewableItems }) => {
    const firstIndex = viewableItems[0]?.index;
    if (typeof firstIndex === 'number') {
      setActiveIndex(firstIndex);
    }
  }).current;

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 55 }).current;

  const finishTo = useCallback(
    async (destination: '/(auth)/login' | '/(auth)/register') => {
      if (isCompleting) return;
      setIsCompleting(true);
      try {
        await completeOnboarding();
        router.replace(destination);
      } finally {
        setIsCompleting(false);
      }
    },
    [completeOnboarding, isCompleting]
  );

  const handleNext = useCallback(() => {
    if (isLastSlide) {
      void finishTo('/(auth)/register');
      return;
    }
    const nextIndex = activeIndex + 1;
    listRef.current?.scrollToIndex({ index: nextIndex, animated: true });
    setActiveIndex(nextIndex);
  }, [activeIndex, finishTo, isLastSlide]);

  const handleSkip = useCallback(() => {
    void finishTo('/(auth)/login');
  }, [finishTo]);

  const handleGoToSignIn = useCallback(() => {
    void finishTo('/(auth)/login');
  }, [finishTo]);

  return {
    slides: ONBOARDING_SLIDES,
    listRef,
    activeIndex,
    isLastSlide,
    isCompleting,
    onViewableItemsChanged,
    viewabilityConfig,
    handleNext,
    handleSkip,
    handleGoToSignIn,
  };
}
