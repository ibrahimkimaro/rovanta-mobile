import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SkeletonBlock } from '@/components/ui/SkeletonCard';
import { VehicleImage } from '@/components/ui/VehicleImage';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { HomeHeader } from '@/features/owner/components/HomeHeader';
import { useOwnerDashboard } from '@/features/owner/hooks/useOwnerDashboard';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useTranslation } from '@/i18n/useTranslation';
import { formatTzs } from '@/lib/format';

export function OwnerOverviewView(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { t } = useTranslation();
  const {
    user,
    fleet,
    stats,
    bookings,
    unreadNotifications,
    isLoading,
    isRefreshing,
    errorMessage,
    refresh,
  } = useOwnerDashboard();

  const featuredFleet = fleet.slice(0, 3);
  const recentBookings = bookings.slice(0, 3);

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={colors.accent} />
      }
    >
      <HomeHeader
        fullName={user?.full_name}
        avatarUrl={user?.avatar_url}
        unreadNotifications={unreadNotifications}
        onPressProfile={() => router.push('/(app)/account')}
        onPressNotifications={() => router.push('/notifications')}
      />

      {errorMessage ? (
        <View
          style={[
            styles.errorBox,
            { backgroundColor: colors.dangerMuted, borderColor: colors.danger },
          ]}
        >
          <Ionicons name="alert-circle" size={16} color={colors.danger} />
          <Text style={[styles.errorText, { color: colors.dangerText }]}>{errorMessage}</Text>
        </View>
      ) : null}

      <Animated.View
        entering={FadeInDown.duration(300)}
        style={[styles.revenueCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
      >
        <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>
          {t('owner_revenue_label')}
        </Text>
        <Text style={[styles.revenueValue, { color: colors.textPrimary }]}>
          {formatTzs(stats.totalRevenueTzs)}
        </Text>
        <View style={styles.kpiRow}>
          <View style={[styles.kpiPill, { backgroundColor: colors.bgInput }]}>
            <Ionicons name="car-sport-outline" size={15} color={colors.accent} />
            <Text style={[styles.kpiText, { color: colors.textPrimary }]}>
              {stats.activeVehicles}/{stats.totalVehicles} Active
            </Text>
          </View>
          <View style={[styles.kpiPill, { backgroundColor: colors.bgInput }]}>
            <Ionicons name="time-outline" size={15} color={colors.warning} />
            <Text style={[styles.kpiText, { color: colors.textPrimary }]}>
              {stats.pendingBookings} Pending
            </Text>
          </View>
        </View>
      </Animated.View>

      {featuredFleet.length > 0 ? (
        <>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {t('owner_fleet_preview')}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.fleetRow}>
            {featuredFleet.map((car) => (
              <View
                key={car.id}
                style={[styles.miniCar, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
              >
                <VehicleImage imageUrl={car.image_url} galleryUrls={car.gallery_urls} height={96} borderRadius={10} />
                <Text style={[styles.miniTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                  {car.title ?? `${car.make ?? ''} ${car.model ?? ''}`.trim()}
                </Text>
                <Text style={[styles.miniRate, { color: colors.textSecondary }]}>
                  {formatTzs(car.daily_rate_tzs)}/day
                </Text>
              </View>
            ))}
          </ScrollView>
        </>
      ) : null}

      <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
        {t('owner_recent_bookings')}
      </Text>

      {isLoading ? (
        <View style={styles.skeletonStack}>
          {[0, 1].map((idx) => (
            <View
              key={idx}
              style={[styles.bookingRow, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
            >
              <View style={styles.bookingInfo}>
                <SkeletonBlock width="58%" height={13} />
                <View style={{ height: 6 }} />
                <SkeletonBlock width="40%" height={10} />
              </View>
              <SkeletonBlock width={72} height={14} />
            </View>
          ))}
        </View>
      ) : recentBookings.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Ionicons name="calendar-outline" size={26} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No bookings yet</Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            Pull down to refresh once renters request your vehicles.
          </Text>
        </View>
      ) : (
        recentBookings.map((booking) => (
          <View
            key={booking.id}
            style={[styles.bookingRow, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
          >
            <View style={styles.bookingInfo}>
              <Text style={[styles.bookingTitle, { color: colors.textPrimary }]}>
                {booking.vehicle_title ?? 'Vehicle Rental'}
              </Text>
              <Text style={[styles.bookingSub, { color: colors.textSecondary }]}>
                {booking.renter_name ?? 'Renter'} · {booking.booking_ref ?? booking.status}
              </Text>
            </View>
            <Text style={[styles.bookingAmount, { color: colors.accent }]}>
              {formatTzs(booking.total_amount_tzs)}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: RovantaSpacing.lg, paddingBottom: 112, gap: RovantaSpacing.md },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 11,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
  },
  errorText: { fontSize: 12.5, fontWeight: '600', flex: 1 },
  revenueCard: { borderRadius: RovantaRadius.lg, borderWidth: 1, padding: RovantaSpacing.md },
  cardLabel: { ...RovantaTypography.caption },
  revenueValue: { fontSize: 26, fontWeight: '800', marginTop: 4, marginBottom: 12 },
  kpiRow: { flexDirection: 'row', gap: 10 },
  kpiPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: RovantaRadius.sm,
  },
  kpiText: { fontSize: 12, fontWeight: '700' },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginTop: 2 },
  fleetRow: { gap: 10 },
  miniCar: { width: 170, borderRadius: RovantaRadius.md, borderWidth: 1, padding: 8, gap: 5 },
  miniTitle: { fontSize: 13, fontWeight: '700' },
  miniRate: { fontSize: 11.5, fontWeight: '600' },
  skeletonStack: { gap: 10 },
  emptyCard: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: RovantaSpacing.lg,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { fontSize: 15, fontWeight: '700' },
  emptySub: { ...RovantaTypography.caption, textAlign: 'center' },
  bookingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
    gap: 10,
  },
  bookingInfo: { flex: 1 },
  bookingTitle: { fontSize: 13.5, fontWeight: '700' },
  bookingSub: { fontSize: 11.5, marginTop: 2 },
  bookingAmount: { fontSize: 13, fontWeight: '800' },
});
