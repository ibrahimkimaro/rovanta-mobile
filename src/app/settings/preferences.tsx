import React from 'react';
import { PreferencesPanel } from '@/features/settings/components/PreferencesPanel';
import { SettingsPageShell } from '@/features/settings/components/SettingsPageShell';
import { useAccountSettings } from '@/features/settings/hooks/useAccountSettings';

export default function PreferencesSettingsScreen(): React.ReactElement {
  const s = useAccountSettings();

  return (
    <SettingsPageShell
      title="Notifications & Appearance"
      subtitle="Theme mode and alert preferences"
      error={s.statusError}
      success={s.statusSuccess}
    >
      <PreferencesPanel notifPrefs={s.notifPrefs} onToggleNotif={s.toggleNotifPref} />
    </SettingsPageShell>
  );
}
