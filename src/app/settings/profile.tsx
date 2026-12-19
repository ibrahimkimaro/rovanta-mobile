import React from 'react';
import { ProfileSettingsPanel } from '@/features/settings/components/ProfileSettingsPanel';
import { SettingsPageShell } from '@/features/settings/components/SettingsPageShell';
import { useAccountSettings } from '@/features/settings/hooks/useAccountSettings';
import { useTranslation } from '@/i18n/useTranslation';

export default function ManageProfileScreen(): React.ReactElement {
  const { t } = useTranslation();
  const s = useAccountSettings();

  return (
    <SettingsPageShell
      title={t('profile_manage_title')}
      subtitle={t('profile_manage_sub')}
      error={s.statusError}
      success={s.statusSuccess}
    >
      <ProfileSettingsPanel
        accountType={s.user?.account_type ?? 'individual'}
        verificationStatus={s.user?.verification_status ?? 'UNVERIFIED'}
        fullName={s.fullName}
        setFullName={s.setFullName}
        phone={s.phone}
        setPhone={s.setPhone}
        city={s.city}
        setCity={s.setCity}
        residentialAddress={s.residentialAddress}
        setResidentialAddress={s.setResidentialAddress}
        emergencyContactName={s.emergencyContactName}
        setEmergencyContactName={s.setEmergencyContactName}
        emergencyContactPhone={s.emergencyContactPhone}
        setEmergencyContactPhone={s.setEmergencyContactPhone}
        businessName={s.businessName}
        setBusinessName={s.setBusinessName}
        tinNumber={s.tinNumber}
        setTinNumber={s.setTinNumber}
        preferredLanguage={s.preferredLanguage}
        setPreferredLanguage={s.setPreferredLanguage}
        isSaving={s.isSavingProfile}
        onSave={s.handleSaveProfile}
      />
    </SettingsPageShell>
  );
}
