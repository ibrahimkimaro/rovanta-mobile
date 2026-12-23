import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import type { AccountRole } from '@/features/auth/schemas/auth-schemas';
import { RoleSwitchOverlay } from '@/features/settings/components/RoleSwitchOverlay';
import { useRoleSwitch } from '@/features/settings/hooks/useRoleSwitch';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import type { TranslationKey } from '@/i18n/messages/en';
import { useTranslation } from '@/i18n/useTranslation';

interface WorkspaceOption {
  role: AccountRole;
  labelKey: TranslationKey;
  descKey: TranslationKey;
  icon: keyof typeof Ionicons.glyphMap;
}

const WORKSPACES: readonly WorkspaceOption[] = [
  {
    role: 'individual',
    labelKey: 'role_renter',
    descKey: 'role_renter_desc',
    icon: 'car-outline',
  },
  {
    role: 'business',
    labelKey: 'role_owner',
    descKey: 'role_owner_desc',
    icon: 'key-outline',
  },
  {
    role: 'driver',
    labelKey: 'role_driver',
    descKey: 'role_driver_desc',
    icon: 'navigate-outline',
  },
];

export function WorkspaceRoleSwitcher(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { t } = useTranslation();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pendingRole, setPendingRole] = useState<AccountRole | null>(null);

  const {
    user,
    activeRole,
    enabledRoles,
    isSwitching,
    switchingRole,
    roleError,
    handleSelectRole,
  } = useRoleSwitch();

  const currentWorkspace =
    WORKSPACES.find((w) => w.role === activeRole) ?? WORKSPACES[0];
  const pendingWorkspace = pendingRole
    ? WORKSPACES.find((w) => w.role === pendingRole) ?? null
    : null;

  const onChooseRole = (role: AccountRole): void => {
    if (role === activeRole) {
      setSheetOpen(false);
      return;
    }
    setPendingRole(role);
  };

  const confirmSwitch = (): void => {
    if (!pendingRole) return;
    const target = pendingRole;
    setPendingRole(null);
    setSheetOpen(false);
    handleSelectRole(target);
  };

  const closeSheet = (): void => {
    setPendingRole(null);
    setSheetOpen(false);
  };

  return (
    <>
      {/* Single Clean Trigger Button */}
      <Pressable
        onPress={() => setSheetOpen(true)}
        disabled={isSwitching}
        style={({ pressed }) => [
          styles.triggerCard,
          { backgroundColor: colors.bgCard, borderColor: colors.border },
          pressed && { opacity: 0.78 },
        ]}
        accessibilityRole="button"
        accessibilityLabel="Switch Workspace"
      >
        <View style={[styles.triggerIcon, { backgroundColor: colors.accentMuted }]}>
          <Ionicons name="swap-horizontal" size={19} color={colors.accent} />
        </View>
        <View style={styles.triggerText}>
          <Text style={[styles.triggerTitle, { color: colors.textPrimary }]}>
            {t('switch_workspace')}
          </Text>
          <Text style={[styles.triggerSub, { color: colors.textSecondary }]}>
            {t('active')}: {t(currentWorkspace.labelKey)}
          </Text>
        </View>
        <View style={[styles.changePill, { backgroundColor: colors.bgInput, borderColor: colors.border }]}>
          <Text style={[styles.changeText, { color: colors.textPrimary }]}>{t('change')}</Text>
          <Ionicons name="chevron-down" size={14} color={colors.textSecondary} />
        </View>
      </Pressable>

      {roleError ? (
        <Text style={[styles.errText, { color: colors.danger }]}>{roleError}</Text>
      ) : null}

      {/* Clean Bottom Sheet Picker with the 3 Workspaces */}
      <Modal
        visible={sheetOpen}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={closeSheet}
      >
        <Animated.View entering={FadeIn.duration(160)} style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeSheet} />

          <Animated.View
            entering={SlideInDown.duration(240)}
            style={[
              styles.sheet,
              { backgroundColor: colors.bgCard, borderColor: colors.border },
            ]}
          >
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
                {pendingWorkspace ? `${t('switch_workspace')}: ${t(pendingWorkspace.labelKey)}` : t('choose_workspace')}
              </Text>
              <Pressable onPress={closeSheet} hitSlop={10}>
                <Ionicons name="close" size={21} color={colors.textSecondary} />
              </Pressable>
            </View>

            {pendingWorkspace ? (
              <View style={styles.warningBox}>
                <View
                  style={[
                    styles.warningBanner,
                    { backgroundColor: colors.warningMuted, borderColor: colors.warning },
                  ]}
                >
                  <Ionicons name="warning-outline" size={20} color={colors.warning} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={[styles.warningTitle, { color: colors.textPrimary }]}>
                      {t(currentWorkspace.labelKey)} → {t(pendingWorkspace.labelKey)}
                    </Text>
                    <Text style={[styles.warningText, { color: colors.textSecondary }]}>
                      • Your single MyRydeLink account, verified NIDA/KYC, messages, and bookings stay
                      synced automatically.{'\n'}
                      • Your dashboard tabs and tools will change to {t(pendingWorkspace.labelKey)}.
                    </Text>
                  </View>
                </View>

                <View style={styles.warningActions}>
                  <Pressable
                    onPress={() => setPendingRole(null)}
                    style={[
                      styles.warnBtn,
                      { backgroundColor: colors.bgInput, borderColor: colors.border },
                    ]}
                  >
                    <Text style={[styles.warnBtnText, { color: colors.textPrimary }]}>
                      {t('back')}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={confirmSwitch}
                    style={[
                      styles.warnBtn,
                      { backgroundColor: colors.accent, borderColor: colors.accent },
                    ]}
                  >
                    <Text style={[styles.warnBtnText, { color: colors.accentOnPrimary }]}>
                      {t('confirm_switch')}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : (
            <View style={styles.optionsList}>
              {WORKSPACES.map((item) => {
                const isActive = activeRole === item.role;
                const isEnabled = enabledRoles.includes(item.role);

                return (
                  <Pressable
                    key={item.role}
                    onPress={() => onChooseRole(item.role)}
                    style={({ pressed }) => [
                      styles.optionRow,
                      {
                        backgroundColor: isActive ? colors.accentMuted : colors.bgInput,
                        borderColor: isActive ? colors.accent : colors.border,
                      },
                      pressed && { opacity: 0.78 },
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isActive }}
                  >
                    <View
                      style={[
                        styles.optionIcon,
                        {
                          backgroundColor: isActive ? colors.accent : colors.bgCard,
                        },
                      ]}
                    >
                      <Ionicons
                        name={item.icon}
                        size={19}
                        color={isActive ? colors.accentOnPrimary : colors.textPrimary}
                      />
                    </View>

                    <View style={styles.optionText}>
                      <Text style={[styles.optionTitle, { color: colors.textPrimary }]}>
                        {t(item.labelKey)}
                      </Text>
                      <Text style={[styles.optionDesc, { color: colors.textSecondary }]}>
                        {t(item.descKey)}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.statusTag,
                        {
                          backgroundColor: isActive ? colors.accent : colors.bgCard,
                          borderColor: isActive ? colors.accent : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusTagText,
                          { color: isActive ? colors.accentOnPrimary : colors.textSecondary },
                        ]}
                      >
                        {isActive ? t('active') : isEnabled ? t('switch_btn') : t('enable_btn')}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
            )}
          </Animated.View>
        </Animated.View>
      </Modal>

      <RoleSwitchOverlay
        visible={isSwitching}
        fromRole={activeRole}
        toRole={switchingRole}
        avatarUrl={user?.avatar_url}
        fullName={user?.full_name}
      />
    </>
  );
}

const styles = StyleSheet.create({
  triggerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
    gap: 11,
  },
  triggerIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  triggerText: { flex: 1 },
  triggerTitle: { fontSize: 13.5, fontWeight: '700' },
  triggerSub: { fontSize: 11.5, marginTop: 1 },
  changePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RovantaRadius.pill,
    borderWidth: 1,
  },
  changeText: { fontSize: 11.5, fontWeight: '700' },
  errText: { fontSize: 12, fontWeight: '600', marginLeft: 4 },
  warningBox: { gap: 12, marginTop: 4 },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
  },
  warningTitle: { fontSize: 13.5, fontWeight: '800' },
  warningText: { fontSize: 12, lineHeight: 18 },
  warningActions: { flexDirection: 'row', gap: 10 },
  warnBtn: {
    flex: 1,
    height: 44,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warnBtnText: { fontSize: 13.5, fontWeight: '800' },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.58)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: RovantaRadius.xl,
    borderTopRightRadius: RovantaRadius.xl,
    borderTopWidth: 1,
    paddingHorizontal: RovantaSpacing.lg,
    paddingTop: 10,
    paddingBottom: 32,
    gap: 14,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    ...RovantaTypography.title,
    fontSize: 17,
  },
  optionsList: {
    gap: 10,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: RovantaRadius.md,
    borderWidth: 1.2,
    gap: 12,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: { flex: 1 },
  optionTitle: { fontSize: 14, fontWeight: '700' },
  optionDesc: { fontSize: 11.5, marginTop: 2 },
  statusTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RovantaRadius.pill,
    borderWidth: 1,
  },
  statusTagText: { fontSize: 11, fontWeight: '700' },
});
