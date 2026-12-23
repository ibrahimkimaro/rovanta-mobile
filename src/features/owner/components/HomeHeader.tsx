import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ThemeToggleButton } from '@/components/ui/ThemeToggleButton';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { RovantaRadius, RovantaTypography } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useTranslation } from '@/i18n/useTranslation';

function getTranslatedGreeting(t: ReturnType<typeof useTranslation>['t']): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return t('greeting_morning');
  if (hour >= 12 && hour < 17) return t('greeting_afternoon');
  if (hour >= 17 && hour < 21) return t('greeting_evening');
  return t('greeting_night');
}

interface HomeHeaderProps {
  fullName?: string | null;
  avatarUrl?: string | null;
  unreadNotifications: number;
  onPressProfile: () => void;
  onPressNotifications: () => void;
}

export function HomeHeader({
  fullName,
  avatarUrl,
  unreadNotifications,
  onPressProfile,
  onPressNotifications,
}: HomeHeaderProps): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { t } = useTranslation();
  const greeting = getTranslatedGreeting(t);

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onPressProfile}
        style={styles.profileCluster}
        accessibilityRole="button"
        accessibilityLabel="Open account profile"
      >
        <UserAvatar avatarUrl={avatarUrl} fullName={fullName} size={46} />

        <View style={styles.textBlock}>
          <Text style={[styles.greeting, { color: colors.textSecondary }]} numberOfLines={1}>
            {greeting},
          </Text>
          <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
            {fullName?.trim() || 'MyRydeLink Member'}
          </Text>
        </View>
      </Pressable>

      <View style={styles.actions}>
        <Pressable
          onPress={() => router.push('/ai')}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Open MyRydeLink AI Assistant"
          style={[
            styles.iconBtn,
            { backgroundColor: colors.bgElevated, borderColor: colors.border },
          ]}
        >
          <Ionicons name="hardware-chip-outline" size={19} color={colors.textPrimary} />
        </Pressable>

        <ThemeToggleButton />

        <Pressable
          onPress={onPressNotifications}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          style={[
            styles.iconBtn,
            { backgroundColor: colors.bgElevated, borderColor: colors.border },
          ]}
        >
          <Ionicons name="notifications-outline" size={19} color={colors.textPrimary} />
          {unreadNotifications > 0 ? (
            <View
              style={[
                styles.badge,
                { backgroundColor: colors.danger, borderColor: colors.bgPrimary },
              ]}
            >
              <Text style={styles.badgeText}>
                {unreadNotifications > 9 ? '9+' : String(unreadNotifications)}
              </Text>
            </View>
          ) : null}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  profileCluster: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  textBlock: {
    flex: 1,
  },
  greeting: {
    ...RovantaTypography.caption,
    fontSize: 12.5,
  },
  name: {
    ...RovantaTypography.subtitle,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    borderWidth: 1.5,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
