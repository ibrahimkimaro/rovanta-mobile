import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BrandButton } from '@/components/ui/BrandButton';
import { FormInput } from '@/components/ui/FormInput';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

interface SecuritySettingsPanelProps {
  currentPassword: string;
  setCurrentPassword: (v: string) => void;
  newPassword: string;
  setNewPassword: (v: string) => void;
  confirmPassword: string;
  setConfirmPassword: (v: string) => void;
  isSavingPassword: boolean;
  onChangePassword: () => void;
  biometricEnabled: boolean;
  onToggleBiometric: () => void;
  isLoggingOut: boolean;
  onLogout: () => void;
}

export function SecuritySettingsPanel(props: SecuritySettingsPanelProps): React.ReactElement {
  const { colors } = useRovantaTheme();

  return (
    <View style={styles.stack}>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.bgCard, borderColor: colors.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <View style={styles.rowLeft}>
            <Ionicons name="finger-print-outline" size={22} color={colors.accent} />
            <View style={styles.flex}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                Biometric Quick Unlock
              </Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                Use Face ID or Fingerprint to unlock MyRydeLink
              </Text>
            </View>
          </View>
          <Switch
            value={props.biometricEnabled}
            onValueChange={props.onToggleBiometric}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.bgCard, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Change Password</Text>

        <FormInput
          label="Current Password"
          value={props.currentPassword}
          onChangeText={props.setCurrentPassword}
          icon="lock-closed-outline"
          secureTextEntry
          editable={!props.isSavingPassword}
          compact
        />
        <FormInput
          label="New Password"
          value={props.newPassword}
          onChangeText={props.setNewPassword}
          placeholder="Minimum 8 characters"
          icon="key-outline"
          secureTextEntry
          editable={!props.isSavingPassword}
          compact
        />
        <FormInput
          label="Confirm New Password"
          value={props.confirmPassword}
          onChangeText={props.setConfirmPassword}
          icon="shield-checkmark-outline"
          secureTextEntry
          editable={!props.isSavingPassword}
          compact
        />

        <BrandButton
          label="Update Password"
          icon="shield-outline"
          onPress={props.onChangePassword}
          loading={props.isSavingPassword}
          compact
        />
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.bgCard, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Privacy & Data Rights (PDPA 2022)
        </Text>
        <Text style={[styles.privacyText, { color: colors.textSecondary }]}>
          Your NIDA, driving licence, and session tokens are encrypted at rest and never shared
          with unauthorized parties.
        </Text>
        <BrandButton
          label="Sign Out"
          icon="log-out-outline"
          variant="secondary"
          onPress={props.onLogout}
          loading={props.isLoggingOut}
          compact
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: RovantaSpacing.md },
  card: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: RovantaSpacing.md,
    gap: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  flex: { flex: 1 },
  rowTitle: { ...RovantaTypography.label, fontSize: 14 },
  rowSub: { ...RovantaTypography.caption, marginTop: 2 },
  sectionTitle: { ...RovantaTypography.label, fontSize: 14, marginBottom: 4 },
  privacyText: { ...RovantaTypography.caption, lineHeight: 18, marginBottom: 6 },
});
