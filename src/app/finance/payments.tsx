import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ListSkeleton } from '@/components/ui/SkeletonCard';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { usePayments } from '@/features/finance/hooks/usePayments';
import { SettingsPageShell } from '@/features/settings/components/SettingsPageShell';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useTranslation } from '@/i18n/useTranslation';
import { formatTzs } from '@/lib/format';

export default function PaymentsScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { t } = useTranslation();
  const p = usePayments();

  return (
    <SettingsPageShell
      title={t('payments_title')}
      subtitle={t('payments_sub')}
    >
      <View style={[styles.heroCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>Total Booking Volume</Text>
        <Text style={[styles.bigVal, { color: colors.textPrimary }]}>
          {formatTzs(p.totalBookingVolumeTzs)}
        </Text>
        <View style={styles.kpiRow}>
          <View style={[styles.kpiBox, { backgroundColor: colors.bgInput }]}>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Payable / Earned</Text>
            <Text style={[styles.kpiVal, { color: colors.successText }]}>
              {formatTzs(p.payableTzs)}
            </Text>
          </View>
          <View style={[styles.kpiBox, { backgroundColor: colors.bgInput }]}>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Pending / Owed</Text>
            <Text style={[styles.kpiVal, { color: colors.warning }]}>{formatTzs(p.owedTzs)}</Text>
          </View>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
        Transaction History ({p.bookings.length + p.ledger.length})
      </Text>

      {p.isLoading ? (
        <ListSkeleton count={3} />
      ) : p.bookings.length === 0 && p.ledger.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Ionicons name="receipt-outline" size={30} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No transactions yet</Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            Booking payments, deposits, and settlements will appear here automatically.
          </Text>
        </View>
      ) : (
        <ScrollView
          scrollEnabled={false}
          refreshControl={
            <RefreshControl refreshing={p.isRefreshing} onRefresh={p.refresh} tintColor={colors.accent} />
          }
          contentContainerStyle={styles.listStack}
        >
          {p.ledger.map((entry) => (
            <View
              key={`led-${entry.id}`}
              style={[styles.txRow, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
            >
              <View style={[styles.iconBox, { backgroundColor: colors.bgInput }]}>
                <Ionicons name="swap-vertical-outline" size={18} color={colors.textPrimary} />
              </View>
              <View style={styles.flex}>
                <Text style={[styles.txTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                  {entry.description || entry.category || entry.entry_type || 'Ledger Entry'}
                </Text>
                <Text style={[styles.txSub, { color: colors.textSecondary }]}>
                  {entry.reference || entry.status || 'Recorded'}
                </Text>
              </View>
              <Text style={[styles.txAmt, { color: colors.textPrimary }]}>
                {formatTzs(entry.amount_tzs)}
              </Text>
            </View>
          ))}

          {p.bookings.map((b) => (
            <View
              key={`bk-${b.id}`}
              style={[styles.txRow, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
            >
              <View style={[styles.iconBox, { backgroundColor: colors.bgInput }]}>
                <Ionicons name="card-outline" size={18} color={colors.textPrimary} />
              </View>
              <View style={styles.flex}>
                <Text style={[styles.txTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                  {b.vehicle_title ?? 'Vehicle Rental'}
                </Text>
                <Text style={[styles.txSub, { color: colors.textSecondary }]}>
                  {b.booking_ref ?? '—'} · {b.mobile_money_provider ?? b.payment_method ?? 'Mobile Money'} ·{' '}
                  {(b.payment_status ?? b.status).toUpperCase()}
                </Text>
              </View>
              <Text style={[styles.txAmt, { color: colors.textPrimary }]}>
                {formatTzs(b.total_amount_tzs)}
              </Text>
            </View>
          ))}
        </ScrollView>
      )}
    </SettingsPageShell>
  );
}

const styles = StyleSheet.create({
  heroCard: { borderRadius: RovantaRadius.lg, borderWidth: 1, padding: 14, gap: 10 },
  label: { ...RovantaTypography.caption },
  bigVal: { fontSize: 25, fontWeight: '800' },
  kpiRow: { flexDirection: 'row', gap: 8 },
  kpiBox: { flex: 1, padding: 10, borderRadius: 10, gap: 3 },
  kpiLabel: { fontSize: 11, fontWeight: '600' },
  kpiVal: { fontSize: 13.5, fontWeight: '800' },
  sectionTitle: { fontSize: 14.5, fontWeight: '800', marginTop: 2 },
  listStack: { gap: 9 },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
    gap: 11,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1 },
  txTitle: { fontSize: 13.5, fontWeight: '700' },
  txSub: { fontSize: 11, marginTop: 2 },
  txAmt: { fontSize: 13, fontWeight: '800' },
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
