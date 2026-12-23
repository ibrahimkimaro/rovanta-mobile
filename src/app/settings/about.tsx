import React from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { SettingsPageShell } from '@/features/settings/components/SettingsPageShell';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useTranslation } from '@/i18n/useTranslation';

const rovantaLogo = require('../../../assets/images/rovanta-logo.png');

const LEGAL_LINKS: readonly { label: string; url: string }[] = [
  { label: 'Terms & Privacy (PDPA 2022)', url: 'https://rovanta-kappa.vercel.app/legal' },
  {
    label: 'Booking & Refund Protection',
    url: 'https://rovanta-kappa.vercel.app/legal/protection',
  },
  { label: 'Contact MyRydeLink Tanzania', url: 'https://rovanta-kappa.vercel.app/contact' },
];

export default function AboutRovantaScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { t } = useTranslation();
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <SettingsPageShell title={t('about_title')} subtitle={t('about_sub')}>
      <View
        style={[
          styles.heroCard,
          { backgroundColor: colors.bgCard, borderColor: colors.border },
        ]}
      >
        <Image source={rovantaLogo} style={styles.logo} resizeMode="contain" />
        <Text style={[styles.brand, { color: colors.textPrimary }]}>MyRydeLink</Text>
        <Text style={[styles.tagline, { color: colors.textSecondary }]}>
          DRIVE · RIDE · RENT · TANZANIA
        </Text>
        <View style={[styles.versionPill, { backgroundColor: colors.bgInput }]}>
          <Text style={[styles.versionText, { color: colors.textSecondary }]}>
            Mobile v{appVersion}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.bgCard, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Our Mission</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          MyRydeLink connects renters with verified vehicle owners and licensed professional drivers
          across Dar es Salaam, Arusha, Zanzibar, Mwanza, Dodoma, and nationwide — built with
          transparent TZS pricing, encrypted communication, and PDPA 2022 data privacy.
        </Text>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.bgCard, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Legal & Policies</Text>
        {LEGAL_LINKS.map((link, idx) => (
          <React.Fragment key={link.url}>
            <Pressable
              onPress={() => void Linking.openURL(link.url)}
              style={styles.linkRow}
            >
              <Text style={[styles.linkLabel, { color: colors.textPrimary }]}>{link.label}</Text>
              <Ionicons name="open-outline" size={17} color={colors.textMuted} />
            </Pressable>
            {idx < LEGAL_LINKS.length - 1 ? (
              <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
            ) : null}
          </React.Fragment>
        ))}
      </View>
    </SettingsPageShell>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: RovantaSpacing.xl,
    alignItems: 'center',
    gap: 6,
  },
  logo: { width: 72, height: 72, borderRadius: 18, marginBottom: 4 },
  brand: { fontSize: 22, fontWeight: '800', letterSpacing: 2.2 },
  tagline: { fontSize: 11, fontWeight: '700', letterSpacing: 1.4 },
  versionPill: {
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RovantaRadius.pill,
  },
  versionText: { fontSize: 11.5, fontWeight: '600' },
  card: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: RovantaSpacing.md,
    gap: 8,
  },
  sectionTitle: { ...RovantaTypography.label, fontSize: 14 },
  body: { ...RovantaTypography.caption, lineHeight: 20 },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  linkLabel: { ...RovantaTypography.label, fontSize: 13.5 },
  divider: { height: 1 },
});
