import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BrandButton } from '@/components/ui/BrandButton';
import { ListSkeleton } from '@/components/ui/SkeletonCard';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { useAgreements } from '@/features/finance/hooks/useAgreements';
import { SettingsPageShell } from '@/features/settings/components/SettingsPageShell';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useTranslation } from '@/i18n/useTranslation';

export default function AgreementsScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { t } = useTranslation();
  const a = useAgreements();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <SettingsPageShell
      title={t('agreements_title')}
      subtitle={t('agreements_sub')}
      error={a.error}
      success={a.notice}
    >
      {a.isLoading ? (
        <ListSkeleton count={3} />
      ) : a.agreements.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Ionicons name="document-text-outline" size={30} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No agreements yet</Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            Rental contracts for your confirmed bookings will appear here for digital OTP signing.
          </Text>
        </View>
      ) : (
        a.agreements.map((item) => {
          const isSigned =
            Boolean(item.agreement_signed_at) ||
            (item.agreement_status ?? '').toUpperCase() === 'SIGNED';
          const hasText = Boolean(item.agreement_text);
          const expanded = expandedId === item.id;
          const isSigningThis = a.signingBookingId === item.id;

          return (
            <View
              key={item.id}
              style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
            >
              <View style={styles.topRow}>
                <View style={styles.flex}>
                  <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
                    {item.vehicle_title ?? 'Vehicle Rental Agreement'}
                  </Text>
                  <Text style={[styles.meta, { color: colors.textSecondary }]}>
                    Ref: {item.booking_ref ?? '—'} · {item.start_date ?? ''} → {item.end_date ?? ''}
                  </Text>
                </View>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: isSigned ? colors.successMuted : colors.warningMuted },
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      { color: isSigned ? colors.successText : colors.warning },
                    ]}
                  >
                    {isSigned ? 'SIGNED' : hasText ? 'PENDING SIGN' : 'DRAFT'}
                  </Text>
                </View>
              </View>

              {hasText ? (
                <Pressable
                  onPress={() => setExpandedId(expanded ? null : item.id)}
                  style={styles.toggleTerms}
                >
                  <Text style={[styles.toggleText, { color: colors.accent }]}>
                    {expanded ? 'Hide contract terms' : 'Read contract terms'}
                  </Text>
                  <Ionicons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={15}
                    color={colors.accent}
                  />
                </Pressable>
              ) : null}

              {expanded && item.agreement_text ? (
                <View style={[styles.termsBox, { backgroundColor: colors.bgInput }]}>
                  <Text style={[styles.termsText, { color: colors.textSecondary }]}>
                    {item.agreement_text}
                  </Text>
                </View>
              ) : null}

              {!isSigned ? (
                isSigningThis ? (
                  <View style={styles.otpRow}>
                    <TextInput
                      value={a.otpCode}
                      onChangeText={(v) => a.setOtpCode(v.replace(/\D/g, '').slice(0, 6))}
                      placeholder="6-digit OTP"
                      placeholderTextColor={colors.textMuted}
                      keyboardType="number-pad"
                      maxLength={6}
                      style={[
                        styles.otpInput,
                        {
                          backgroundColor: colors.bgInput,
                          borderColor: colors.border,
                          color: colors.textPrimary,
                        },
                      ]}
                    />
                    <BrandButton
                      label="Sign Now"
                      onPress={() => a.submitSignature(item.id)}
                      loading={a.isBusy}
                      compact
                      style={styles.signBtn}
                    />
                  </View>
                ) : (
                  <View style={styles.btnRow}>
                    {!hasText ? (
                      <BrandButton
                        label="Generate Agreement"
                        variant="secondary"
                        onPress={() => a.handleGenerate(item.id)}
                        loading={a.isBusy}
                        compact
                        style={styles.flex}
                      />
                    ) : null}
                    <BrandButton
                      label="Sign with OTP"
                      icon="create-outline"
                      onPress={() => a.handleSendOtp(item.id)}
                      loading={a.isBusy}
                      compact
                      style={styles.flex}
                    />
                  </View>
                )
              ) : null}
            </View>
          );
        })
      )}
    </SettingsPageShell>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: RovantaRadius.lg, borderWidth: 1, padding: 14, gap: 10 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  flex: { flex: 1 },
  title: { fontSize: 14.5, fontWeight: '800' },
  meta: { fontSize: 11.5, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: RovantaRadius.pill },
  badgeText: { fontSize: 10, fontWeight: '800' },
  toggleTerms: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  toggleText: { fontSize: 12.5, fontWeight: '700' },
  termsBox: { padding: 11, borderRadius: 10 },
  termsText: { fontSize: 12, lineHeight: 18 },
  btnRow: { flexDirection: 'row', gap: 8 },
  otpRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  otpInput: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1.2,
    paddingHorizontal: 12,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 3,
  },
  signBtn: { minWidth: 118 },
  emptyCard: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: RovantaSpacing.xl,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: { fontSize: 15, fontWeight: '700' },
  emptySub: { ...RovantaTypography.caption, textAlign: 'center' },
});
