import React from 'react';
import { PreferencesPanel } from '@/features/settings/components/PreferencesPanel';
import { SettingsPageShell } from '@/features/settings/components/SettingsPageShell';
import { useAccountSettings } from '@/features/settings/hooks/useAccountSettings';
import { useTranslation } from '@/i18n/useTranslation';

export default function PreferencesSettingsScreen(): React.ReactElement {
  const { t } = useTranslation();
  const s = useAccountSettings();

  return (
    <SettingsPageShell
      title={t('preferences_title')}
      subtitle={t('preferences_sub')}
      error={s.statusError}
      success={s.statusSuccess}
    >
      <PreferencesPanel notifPrefs={s.notifPrefs} onToggleNotif={s.toggleNotifPref} />
    </SettingsPageShell>
  );
}
