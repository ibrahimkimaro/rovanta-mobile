import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemeToggleButton } from '@/components/ui/ThemeToggleButton';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { SignOutDialog } from '@/features/settings/components/SignOutDialog';
import { WorkspaceRoleSwitcher } from '@/features/settings/components/WorkspaceRoleSwitcher';
import { useQuickLanguage } from '@/features/settings/hooks/useQuickLanguage';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import type { TranslationKey } from '@/i18n/messages/en';
import { useTranslation } from '@/i18n/useTranslation';
import { useAuthStore } from '@/store/auth-store';

type SettingsRoute =
  | '/settings/profile'
  | '/settings/kyc'
  | '/finance/payments'
  | '/finance/agreements'
  | '/settings/security'
  | '/settings/preferences'
  | '/settings/help'
  | '/settings/about';

interface MenuItem {
  id: string;
  titleKey: TranslationKey;
  subtitleKey: TranslationKey;
  icon: keyof typeof Ionicons.glyphMap;
  route: SettingsRoute;
}

const ACCOUNT_MENU: readonly MenuItem[] = [
  {
    id: 'profile',
    titleKey: 'menu_manage_profile',
    subtitleKey: 'menu_manage_profile_sub',
    icon: 'person-outline',
    route: '/settings/profile',
  },
  {
    id: 'kyc',
    titleKey: 'menu_kyc',
    subtitleKey: 'menu_kyc_sub',
    icon: 'id-card-outline',
    route: '/settings/kyc',
  },
  {
    id: 'payments',
    titleKey: 'menu_payments',
    subtitleKey: 'menu_payments_sub',
    icon: 'wallet-outline',
    route: '/finance/payments',
  },
  {
    id: 'agreements',
    titleKey: 'menu_agreements',
    subtitleKey: 'menu_agreements_sub',
    icon: 'document-text-outline',
    route: '/finance/agreements',
  },
  {
    id: 'security',
    titleKey: 'menu_security',
    subtitleKey: 'menu_security_sub',
    icon: 'shield-checkmark-outline',
    route: '/settings/security',
  },
  {
    id: 'preferences',
    titleKey: 'menu_preferences',
    subtitleKey: 'menu_preferences_sub',
    icon: 'notifications-outline',
    route: '/settings/preferences',
  },
];

const SUPPORT_MENU: readonly MenuItem[] = [
  {
    id: 'help',
    titleKey: 'menu_help',
    subtitleKey: 'menu_help_sub',
    icon: 'help-circle-outline',
    route: '/settings/help',
  },
  {
    id: 'about',
    titleKey: 'menu_about',
    subtitleKey: 'menu_about_sub',
    icon: 'information-circle-outline',
    route: '/settings/about',
  },
];

export default function AccountTabScreen(): React.ReactElement {
  const { colors, isDark } = useRovantaTheme();
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const { language, isUpdating: isLangUpdating, toggleLanguage } = useQuickLanguage();
  const { handleLogout, isPending: isLoggingOut } = useLogout();
  const [showSignOutDialog, setShowSignOutDialog] = useState(false);

  const roleLabel =
    user?.account_type === 'business'
      ? t('role_owner')
      : user?.account_type === 'driver'
        ? t('role_driver')
        : t('role_renter');

  const kycRaw = (user?.verification_status ?? 'UNVERIFIED').toUpperCase();
  const isVerified = kycRaw === 'VERIFIED';

  const renderMenuGroup = (items: readonly MenuItem[]): React.ReactElement => (
    <View
      style={[
        styles.menuCard,
        { backgroundColor: colors.bgCard, borderColor: colors.border },
      ]}
    >
      {items.map((item, idx) => (
        <React.Fragment key={item.id}>
          <Pressable
            onPress={() => router.push(item.route)}
            style={({ pressed }) => [styles.menuRow, pressed && { opacity: 0.7 }]}
            accessibilityRole="button"
            accessibilityLabel={t(item.titleKey)}
          >
            <View style={[styles.menuIconWrap, { backgroundColor: colors.bgInput }]}>
              <Ionicons name={item.icon} size={19} color={colors.textPrimary} />
            </View>
            <View style={styles.menuText}>
              <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>
                {t(item.titleKey)}
              </Text>
              <Text style={[styles.menuSub, { color: colors.textSecondary }]} numberOfLines={1}>
                {t(item.subtitleKey)}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
          {idx < items.length - 1 ? (
            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
          ) : null}
        </React.Fragment>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Top Bar with Language & Theme Toggles */}
        <View style={styles.topHeader}>
          <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>
            {t('profile_title')}
          </Text>
          <View style={styles.topActions}>
            <Pressable
              onPress={toggleLanguage}
              disabled={isLangUpdating}
              style={[
                styles.langBtn,
                { backgroundColor: colors.bgElevated, borderColor: colors.border },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Switch language"
            >
              <Ionicons name="globe-outline" size={16} color={colors.textPrimary} />
              <Text style={[styles.langBtnText, { color: colors.textPrimary }]}>
                {language === 'sw' ? 'SW' : 'EN'}
              </Text>
            </Pressable>
            <ThemeToggleButton />
          </View>
        </View>

        {/* Elevated Tall Profile Hero Banner */}
        <LinearGradient
          colors={isDark ? ['#1D1D22', '#121216'] : ['#FFFFFF', '#F2F2F5']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.heroCard, { borderColor: colors.border }]}
        >
          <View style={styles.heroTopRow}>
            <UserAvatar
              avatarUrl={user?.avatar_url}
              fullName={user?.full_name}
              size={60}
              borderColor={colors.accentBorder}
              borderWidth={1.8}
            />
            <View style={styles.heroInfo}>
              <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
                {user?.full_name ?? 'MyRydeLink Member'}
              </Text>
              <Text style={[styles.email, { color: colors.textSecondary }]} numberOfLines={1}>
                {user?.email ?? ''}
              </Text>
              {user?.city ? (
                <View style={styles.cityRow}>
                  <Ionicons name="location-outline" size={13} color={colors.textMuted} />
                  <Text style={[styles.cityText, { color: colors.textMuted }]}>
                    {user.city}, Tanzania
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          <View style={[styles.heroFooter, { borderTopColor: colors.borderSubtle }]}>
            <View style={styles.badgesRow}>
              <View style={[styles.badge, { backgroundColor: colors.accentMuted }]}>
                <Text style={[styles.badgeText, { color: colors.accent }]}>{roleLabel}</Text>
              </View>
              <View
                style={[
                  styles.badge,
                  { backgroundColor: isVerified ? colors.successMuted : colors.warningMuted },
                ]}
              >
                <Ionicons
                  name={isVerified ? 'checkmark-circle' : 'time-outline'}
                  size={12}
                  color={isVerified ? colors.success : colors.warning}
                />
                <Text
                  style={[
                    styles.badgeText,
                    { color: isVerified ? colors.successText : colors.warning },
                  ]}
                >
                  {isVerified ? t('verified') : kycRaw.replace(/_/g, ' ')}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => router.push('/settings/profile')}
              style={[styles.editChip, { borderColor: colors.border }]}
            >
              <Ionicons name="create-outline" size={14} color={colors.textPrimary} />
              <Text style={[styles.editChipText, { color: colors.textPrimary }]}>{t('edit')}</Text>
            </Pressable>
          </View>
        </LinearGradient>

        {/* Switch between Renter / Owner / Pro Driver */}
        <WorkspaceRoleSwitcher />

        <Text style={[styles.groupHeading, { color: colors.textSecondary }]}>
          {t('menu_account_section')}
        </Text>
        {renderMenuGroup(ACCOUNT_MENU)}

        <Text style={[styles.groupHeading, { color: colors.textSecondary }]}>
          {t('menu_support_section')}
        </Text>
        {renderMenuGroup(SUPPORT_MENU)}

        {/* Premium Gradient Sign Out Button */}
        <Pressable
          onPress={() => setShowSignOutDialog(true)}
          style={({ pressed }) => [styles.signOutWrap, pressed && { opacity: 0.82 }]}
          accessibilityRole="button"
          accessibilityLabel={t('sign_out')}
        >
          <LinearGradient
            colors={['#E11D48', '#9F1239']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.signOutGrad}
          >
            <Ionicons name="log-out-outline" size={19} color="#FFFFFF" />
            <Text style={styles.signOutText}>{t('sign_out')}</Text>
          </LinearGradient>
        </Pressable>
      </ScrollView>

      <SignOutDialog
        visible={showSignOutDialog}
        fullName={user?.full_name}
        email={user?.email}
        avatarUrl={user?.avatar_url}
        roleLabel={roleLabel}
        isLoggingOut={isLoggingOut}
        onStay={() => setShowSignOutDialog(false)}
        onConfirmSignOut={handleLogout}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 112,
    gap: 12,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  screenTitle: { fontSize: 20, fontWeight: '800', letterSpacing: -0.3 },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langBtn: {
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 11,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  langBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  heroCard: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroInfo: { flex: 1, gap: 2 },
  name: { fontSize: 16.5, fontWeight: '800', letterSpacing: -0.2 },
  email: { fontSize: 12, fontWeight: '500' },
  cityRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 1 },
  cityText: { fontSize: 11, fontWeight: '500' },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 8,
  },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, flex: 1 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RovantaRadius.pill,
  },
  badgeText: { fontSize: 10.5, fontWeight: '700' },
  editChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RovantaRadius.pill,
    borderWidth: 1,
  },
  editChipText: { fontSize: 11.5, fontWeight: '700' },
  groupHeading: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 2,
    marginLeft: 4,
  },
  menuCard: {
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 12,
    gap: 11,
  },
  menuIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: { flex: 1 },
  menuTitle: { fontSize: 13.5, fontWeight: '600' },
  menuSub: { fontSize: 11.5, fontWeight: '400', marginTop: 1 },
  divider: { height: 1, marginLeft: 57 },
  signOutWrap: {
    marginTop: 4,
    borderRadius: RovantaRadius.md,
    overflow: 'hidden',
  },
  signOutGrad: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  signOutText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
