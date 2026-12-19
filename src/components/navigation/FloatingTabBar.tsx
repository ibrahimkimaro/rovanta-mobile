import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import type { Tabs } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import type { TranslationKey } from '@/i18n/messages/en';
import { useTranslation } from '@/i18n/useTranslation';
import { useAuthStore } from '@/store/auth-store';

type FloatingTabBarProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>
>[0];

interface TabMeta {
  label: string;
  activeIcon: keyof typeof Ionicons.glyphMap;
  inactiveIcon: keyof typeof Ionicons.glyphMap;
}



// do not change this tab baem or icon fo home and icon home an home-outline for all account


function getTabMeta(
  routeName: string,
  t: (key: TranslationKey) => string,
  accountType?: string
): TabMeta {
  if (routeName === 'account') {
    return { label: t('tab_profile'), activeIcon: 'person', inactiveIcon: 'person-outline' };
  }
  if (routeName === 'messages') {
    return { label: t('tab_messages'), activeIcon: 'chatbubbles', inactiveIcon: 'chatbubbles-outline' };
  }

  if (accountType === 'business') {
    if (routeName === 'home') {
      return { label: t('tab_home'), activeIcon: 'home', inactiveIcon: 'home-outline' };
    }
    if (routeName === 'fleet') {
      return { label: t('tab_fleet'), activeIcon: 'car-sport', inactiveIcon: 'car-sport-outline' };
    }
    if (routeName === 'bookings') {
      return { label: t('tab_bookings'), activeIcon: 'calendar', inactiveIcon: 'calendar-outline' };
    }
  }

  if (accountType === 'driver') {
    if (routeName === 'home') {
      return { label: t('tab_home'), activeIcon: 'home', inactiveIcon: 'home-outline' };
    }
    if (routeName === 'fleet') {
      return { label: t('tab_requests'), activeIcon: 'flash', inactiveIcon: 'flash-outline' };
    }
    if (routeName === 'bookings') {
      return { label: t('tab_trips'), activeIcon: 'navigate', inactiveIcon: 'navigate-outline' };
    }
  }

  // Default: Renter ('individual')
  if (routeName === 'home') {
    return { label: t('tab_home'), activeIcon: 'home', inactiveIcon: 'home-outline' };
  }
  if (routeName === 'fleet') {
    return { label: t('tab_drivers'), activeIcon: 'id-card', inactiveIcon: 'id-card-outline' };
  }
  if (routeName === 'bookings') {
    return { label: t('tab_trips'), activeIcon: 'briefcase', inactiveIcon: 'briefcase-outline' };
  }

  return { label: routeName, activeIcon: 'ellipse', inactiveIcon: 'ellipse-outline' };
}

export function FloatingTabBar({
  state,
  emitter,
  navigateToTab,
  insets,
}: FloatingTabBarProps): React.ReactElement {
  const { colors, isDark } = useRovantaTheme();
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const [barWidth, setBarWidth] = useState(0);

  const count = state.routes.length;
  const slotWidth = count > 0 && barWidth > 0 ? barWidth / count : 0;
  const spotlightX = useSharedValue(0);

  useEffect(() => {
    if (slotWidth > 0) {
      spotlightX.value = withSpring(state.index * slotWidth, {
        damping: 18,
        stiffness: 220,
        mass: 0.75,
      });
    }
  }, [state.index, slotWidth, spotlightX]);

  const spotlightStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: spotlightX.value }],
  }));

  const handleLayout = (event: LayoutChangeEvent): void => {
    setBarWidth(event.nativeEvent.layout.width);
  };

  const bottomOffset = Math.max(insets.bottom, Platform.OS === 'ios' ? 14 : 10) + 6;

  return (
    <View style={[styles.wrapper, { bottom: bottomOffset }]} pointerEvents="box-none">
      <View
        onLayout={handleLayout}
        style={[
          styles.bar,
          {
            backgroundColor: colors.tabBarBg,
            borderColor: isDark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(15, 23, 42, 0.08)',
            shadowColor: isDark ? '#000000' : '#0F172A',
          },
        ]}
      >
        {slotWidth > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[styles.spotlightContainer, { width: slotWidth }, spotlightStyle]}
          >
            <View style={[styles.topGlowBar, { backgroundColor: colors.accent }]} />
            <LinearGradient
              colors={
                isDark
                  ? ['rgba(255, 255, 255, 0.22)', 'rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0)']
                  : ['rgba(10, 10, 10, 0.14)', 'rgba(10, 10, 10, 0.03)', 'rgba(10, 10, 10, 0)']
              }
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.spotlightCone}
            />
          </Animated.View>
        ) : null}

        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const isProfileTab = route.name === 'account';
          const meta = getTabMeta(route.name, t, user?.account_type);

          const handlePress = (): void => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={handlePress}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={meta.label}
              style={styles.tabButton}
            >
              {isProfileTab ? (
                <UserAvatar
                  avatarUrl={user?.avatar_url}
                  fullName={user?.full_name}
                  size={24}
                  borderWidth={isFocused ? 2 : 1.2}
                  borderColor={isFocused ? colors.accent : colors.textMuted}
                />
              ) : (
                <Ionicons
                  name={isFocused ? meta.activeIcon : meta.inactiveIcon}
                  size={21}
                  color={isFocused ? colors.accent : colors.textMuted}
                />
              )}
              <Text
                style={[
                  styles.label,
                  {
                    color: isFocused ? colors.accent : colors.textMuted,
                    fontWeight: isFocused ? '700' : '600',
                  },
                ]}
                numberOfLines={1}
              >
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 50,
  },
  bar: {
    height: 66,
    borderRadius: 28,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 14,
  },
  spotlightContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
  },
  topGlowBar: {
    width: 32,
    height: 3.5,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
  },
  spotlightCone: {
    width: '82%',
    height: '100%',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    borderTopRightRadius: 24,
    borderTopLeftRadius: 24,
  },
  tabButton: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingTop: 2,
  },
  label: {
    fontSize: 10.5,
    letterSpacing: 0.15,
  },
});
