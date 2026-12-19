import React, { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import * as Device from 'expo-device';
import { Ionicons } from '@expo/vector-icons';
import { BrandButton } from '@/components/ui/BrandButton';
import { RovantaRadius } from '@/config/theme';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { SecuritySettingsPanel } from '@/features/settings/components/SecuritySettingsPanel';
import { SettingsPageShell } from '@/features/settings/components/SettingsPageShell';
import { useAccountSettings } from '@/features/settings/hooks/useAccountSettings';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useTranslation } from '@/i18n/useTranslation';
import { checkDeviceIntegrity, type DeviceIntegrityReport } from '@/lib/app-integrity';
import { useAuthStore } from '@/store/auth-store';

export default function SecuritySettingsScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const s = useAccountSettings();
  const { handleLogout, isPending: isLoggingOut } = useLogout();
  const [integrityReport, setIntegrityReport] = useState<DeviceIntegrityReport | null>(null);
  const [checkingIntegrity, setCheckingIntegrity] = useState(false);

  const deviceLabel = [Device.brand, Device.modelName].filter(Boolean).join(' ') || Platform.OS.toUpperCase();
  const osLabel = `${Device.osName ?? Platform.OS} ${Device.osVersion ?? ''}`.trim();

  const handleRunIntegrityCheck = async (): Promise<void> => {
    if (checkingIntegrity) return;
    setCheckingIntegrity(true);
    try {
      const report = await checkDeviceIntegrity();
      setIntegrityReport(report);
    } finally {
      setCheckingIntegrity(false);
    }
  };

  return (
    <SettingsPageShell
      title={t('security_title')}
      subtitle={t('security_sub')}
      error={s.statusError}
      success={s.statusSuccess}
    >
      <SecuritySettingsPanel
        currentPassword={s.currentPassword}
        setCurrentPassword={s.setCurrentPassword}
        newPassword={s.newPassword}
        setNewPassword={s.setNewPassword}
        confirmPassword={s.confirmPassword}
        setConfirmPassword={s.setConfirmPassword}
        isSavingPassword={s.isSavingPassword}
        onChangePassword={s.handleChangePassword}
        biometricEnabled={s.biometricEnabled}
        onToggleBiometric={s.toggleBiometric}
        isLoggingOut={isLoggingOut}
        onLogout={handleLogout}
      />

      {/* Hardware Device App Integrity Shield (@expo/app-integrity) */}
      <View
        style={[
          styles.integrityCard,
          { backgroundColor: colors.bgCard, borderColor: colors.border },
        ]}
      >
        <View style={styles.integrityHeader}>
          <Ionicons
            name="shield-checkmark-outline"
            size={20}
            color={integrityReport?.verified ? colors.success : colors.textPrimary}
          />
          <View style={styles.flex}>
            <Text style={[styles.integrityTitle, { color: colors.textPrimary }]}>
              Device App Integrity
            </Text>
            <Text style={[styles.integritySub, { color: colors.textSecondary }]}>
              Apple App Attest & Google Play Integrity hardware verification
            </Text>
          </View>
        </View>

        {integrityReport ? (
          <View
            style={[
              styles.reportBox,
              {
                backgroundColor: integrityReport.verified
                  ? colors.successMuted
                  : colors.bgInput,
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.reportProvider,
                {
                  color: integrityReport.verified ? colors.successText : colors.textPrimary,
                },
              ]}
            >
              {integrityReport.provider} · {integrityReport.verified ? 'Verified' : 'Standby'}
            </Text>
            <Text style={[styles.reportDetail, { color: colors.textSecondary }]}>
              {integrityReport.detail}
            </Text>
            {integrityReport.keyOrTokenPreview ? (
              <Text style={[styles.reportKey, { color: colors.textMuted }]}>
                Key: {integrityReport.keyOrTokenPreview}
              </Text>
            ) : null}
          </View>
        ) : null}

        <BrandButton
          label={integrityReport ? t('security_reverify_device') : t('security_verify_device')}
          icon="hardware-chip-outline"
          variant="secondary"
          compact
          loading={checkingIntegrity}
          onPress={() => void handleRunIntegrityCheck()}
        />
      </View>

      {/* Active Session, Encrypted Storage & PDPA 2022 Protection */}
      <View
        style={[
          styles.integrityCard,
          { backgroundColor: colors.bgCard, borderColor: colors.border },
        ]}
      >
        <View style={styles.integrityHeader}>
          <Ionicons name="phone-portrait-outline" size={20} color={colors.textPrimary} />
          <View style={styles.flex}>
            <Text style={[styles.integrityTitle, { color: colors.textPrimary }]}>
              Active Device & Session Shield
            </Text>
            <Text style={[styles.integritySub, { color: colors.textSecondary }]}>
              Encrypted SecureStore token & persistent session
            </Text>
          </View>
        </View>

        <View style={[styles.sessionRow, { borderTopColor: colors.borderSubtle }]}>
          <Text style={[styles.sessionLabel, { color: colors.textSecondary }]}>Device</Text>
          <Text style={[styles.sessionVal, { color: colors.textPrimary }]}>{deviceLabel}</Text>
        </View>
        <View style={[styles.sessionRow, { borderTopColor: colors.borderSubtle }]}>
          <Text style={[styles.sessionLabel, { color: colors.textSecondary }]}>System</Text>
          <Text style={[styles.sessionVal, { color: colors.textPrimary }]}>{osLabel}</Text>
        </View>
        <View style={[styles.sessionRow, { borderTopColor: colors.borderSubtle }]}>
          <Text style={[styles.sessionLabel, { color: colors.textSecondary }]}>Account</Text>
          <Text style={[styles.sessionVal, { color: colors.textPrimary }]} numberOfLines={1}>
            {user?.email ?? 'Signed in'}
          </Text>
        </View>
        <View style={[styles.sessionRow, { borderTopColor: colors.borderSubtle }]}>
          <Text style={[styles.sessionLabel, { color: colors.textSecondary }]}>Encryption</Text>
          <Text style={[styles.sessionVal, { color: colors.success }]}>
            Keychain / Keystore · TLS 1.3 · PDPA 2022
          </Text>
        </View>
      </View>
    </SettingsPageShell>
  );
}

const styles = StyleSheet.create({
  integrityCard: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  integrityHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flex: { flex: 1 },
  integrityTitle: { fontSize: 14.5, fontWeight: '800' },
  integritySub: { fontSize: 12, marginTop: 1 },
  reportBox: { borderRadius: 10, borderWidth: 1, padding: 10, gap: 3 },
  reportProvider: { fontSize: 12.5, fontWeight: '800' },
  reportDetail: { fontSize: 11.5, lineHeight: 16 },
  reportKey: { fontSize: 10.5, fontFamily: 'monospace' },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    gap: 10,
  },
  sessionLabel: { fontSize: 12, fontWeight: '600' },
  sessionVal: { fontSize: 12, fontWeight: '700', flex: 1, textAlign: 'right' },
});
