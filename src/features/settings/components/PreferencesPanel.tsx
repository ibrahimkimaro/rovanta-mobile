import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import type { NotificationPrefs } from '@/features/settings/schemas/settings-schemas';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import type { ThemeMode } from '@/store/theme-store';

const THEME_MODES: readonly {
  value: ThemeMode;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: 'light', label: 'Light', icon: 'sunny-outline' },
  { value: 'dark', label: 'Dark', icon: 'moon-outline' },
  { value: 'system', label: 'System', icon: 'phone-portrait-outline' },
];

interface PreferencesPanelProps {
  notifPrefs: NotificationPrefs;
  onToggleNotif: (key: keyof NotificationPrefs) => void;
}

export function PreferencesPanel({
  notifPrefs,
  onToggleNotif,
}: PreferencesPanelProps): React.ReactElement {
  const { colors, mode, setMode } = useRovantaTheme();

  return (
    <View style={styles.stack}>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.bgCard, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Appearance</Text>
        <View style={styles.themeRow}>
          {THEME_MODES.map((opt) => {
            const active = mode === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => void setMode(opt.value)}
                style={[
                  styles.themeChip,
                  {
                    backgroundColor: active ? colors.accentMuted : colors.bgInput,
                    borderColor: active ? colors.accent : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={opt.icon}
                  size={17}
                  color={active ? colors.accent : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.themeText,
                    { color: active ? colors.accent : colors.textPrimary },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.bgCard, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Notifications</Text>

        <View style={styles.switchRow}>
          <View style={styles.flex}>
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Booking Updates</Text>
            <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
              Approvals, trip status & payment alerts
            </Text>
          </View>
          <Switch
            value={notifPrefs.booking_updates}
            onValueChange={() => onToggleNotif('booking_updates')}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

        <View style={styles.switchRow}>
          <View style={styles.flex}>
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
              Chat & Call Alerts
            </Text>
            <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
              Incoming direct messages and voice/video calls
            </Text>
          </View>
          <Switch
            value={notifPrefs.chat_alerts}
            onValueChange={() => onToggleNotif('chat_alerts')}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

        <View style={styles.switchRow}>
          <View style={styles.flex}>
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
              Offers & Updates
            </Text>
            <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
              Seasonal Tanzania travel promotions
            </Text>
          </View>
          <Switch
            value={notifPrefs.marketing_offers}
            onValueChange={() => onToggleNotif('marketing_offers')}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor="#FFFFFF"
          />
        </View>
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
    gap: 10,
  },
  sectionTitle: { ...RovantaTypography.label, fontSize: 14 },
  themeRow: { flexDirection: 'row', gap: 8 },
  themeChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: RovantaRadius.sm,
    borderWidth: 1.2,
  },
  themeText: { fontSize: 12, fontWeight: '700' },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  flex: { flex: 1 },
  rowTitle: { ...RovantaTypography.label, fontSize: 14 },
  rowSub: { ...RovantaTypography.caption, marginTop: 2 },
  divider: { height: 1, width: '100%' },
});
