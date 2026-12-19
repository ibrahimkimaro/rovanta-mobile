import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BrandButton } from '@/components/ui/BrandButton';
import { FormInput } from '@/components/ui/FormInput';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

interface ProfileSettingsPanelProps {
  accountType: string;
  verificationStatus: string;
  fullName: string;
  setFullName: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  city: string;
  setCity: (v: string) => void;
  residentialAddress: string;
  setResidentialAddress: (v: string) => void;
  emergencyContactName: string;
  setEmergencyContactName: (v: string) => void;
  emergencyContactPhone: string;
  setEmergencyContactPhone: (v: string) => void;
  businessName: string;
  setBusinessName: (v: string) => void;
  tinNumber: string;
  setTinNumber: (v: string) => void;
  preferredLanguage: 'en' | 'sw';
  setPreferredLanguage: (v: 'en' | 'sw') => void;
  isSaving: boolean;
  onSave: () => void;
}

export function ProfileSettingsPanel(props: ProfileSettingsPanelProps): React.ReactElement {
  const { colors } = useRovantaTheme();
  const isOwner = props.accountType === 'business';
  const isVerified = props.verificationStatus.toUpperCase() === 'VERIFIED';

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.bgCard, borderColor: colors.border },
      ]}
    >
      <View
        style={[
          styles.kycBar,
          {
            backgroundColor: isVerified ? colors.successMuted : colors.warningMuted,
            borderColor: isVerified ? colors.success : colors.warning,
          },
        ]}
      >
        <Ionicons
          name={isVerified ? 'shield-checkmark' : 'document-text-outline'}
          size={18}
          color={isVerified ? colors.success : colors.warning}
        />
        <Text
          style={[
            styles.kycText,
            { color: isVerified ? colors.successText : colors.warning },
          ]}
        >
          KYC Status: {props.verificationStatus.replace(/_/g, ' ')}
        </Text>
      </View>

      <FormInput
        label="Full Legal Name"
        value={props.fullName}
        onChangeText={props.setFullName}
        icon="person-outline"
        autoCapitalize="words"
        editable={!props.isSaving}
        compact
      />

      <View style={styles.twoCol}>
        <FormInput
          label="Phone"
          value={props.phone}
          onChangeText={props.setPhone}
          icon="call-outline"
          keyboardType="phone-pad"
          editable={!props.isSaving}
          compact
          containerStyle={styles.flex}
        />
        <FormInput
          label="City"
          value={props.city}
          onChangeText={props.setCity}
          icon="location-outline"
          autoCapitalize="words"
          editable={!props.isSaving}
          compact
          containerStyle={styles.flex}
        />
      </View>

      <FormInput
        label="Residential Address"
        value={props.residentialAddress}
        onChangeText={props.setResidentialAddress}
        placeholder="Street, Ward, District"
        icon="home-outline"
        autoCapitalize="words"
        editable={!props.isSaving}
        compact
      />

      <View style={styles.twoCol}>
        <FormInput
          label="Emergency Contact"
          value={props.emergencyContactName}
          onChangeText={props.setEmergencyContactName}
          placeholder="Next of kin"
          icon="medkit-outline"
          autoCapitalize="words"
          editable={!props.isSaving}
          compact
          containerStyle={styles.flex}
        />
        <FormInput
          label="Emergency Phone"
          value={props.emergencyContactPhone}
          onChangeText={props.setEmergencyContactPhone}
          placeholder="+255..."
          icon="call-outline"
          keyboardType="phone-pad"
          editable={!props.isSaving}
          compact
          containerStyle={styles.flex}
        />
      </View>

      {isOwner ? (
        <View style={styles.twoCol}>
          <FormInput
            label="Business / Fleet Name"
            value={props.businessName}
            onChangeText={props.setBusinessName}
            icon="briefcase-outline"
            autoCapitalize="words"
            editable={!props.isSaving}
            compact
            containerStyle={styles.flex}
          />
          <FormInput
            label="TIN Number"
            value={props.tinNumber}
            onChangeText={props.setTinNumber}
            icon="card-outline"
            editable={!props.isSaving}
            compact
            containerStyle={styles.flex}
          />
        </View>
      ) : null}

      <Text style={[styles.langLabel, { color: colors.textSecondary }]}>Language</Text>
      <View style={styles.langRow}>
        {(['en', 'sw'] as const).map((code) => {
          const active = props.preferredLanguage === code;
          return (
            <Pressable
              key={code}
              onPress={() => props.setPreferredLanguage(code)}
              style={[
                styles.langChip,
                {
                  backgroundColor: active ? colors.accentMuted : colors.bgInput,
                  borderColor: active ? colors.accent : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.langText,
                  { color: active ? colors.accent : colors.textPrimary },
                ]}
              >
                {code === 'en' ? 'English' : 'Kiswahili'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <BrandButton
        label="Save Profile"
        icon="checkmark-circle-outline"
        onPress={props.onSave}
        loading={props.isSaving}
        compact
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: RovantaSpacing.md,
  },
  kycBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: RovantaRadius.sm,
    borderWidth: 1,
    marginBottom: 12,
  },
  kycText: {
    fontSize: 12,
    fontWeight: '700',
  },
  twoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  flex: { flex: 1 },
  langLabel: {
    ...RovantaTypography.label,
    fontSize: 12,
    marginBottom: 6,
  },
  langRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  langChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RovantaRadius.sm,
    borderWidth: 1.2,
    alignItems: 'center',
  },
  langText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
