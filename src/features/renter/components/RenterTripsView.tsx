import React, { useCallback } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ListSkeleton } from '@/components/ui/SkeletonCard';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import type { OwnerBooking } from '@/features/owner/schemas/owner-schemas';
import { useRenterMarketplace } from '@/features/renter/hooks/useRenterMarketplace';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useTranslation } from '@/i18n/useTranslation';
import { addTripToCalendar } from '@/lib/calendar-service';
import { formatTzs } from '@/lib/format';
import { sendSmsMessage } from '@/lib/sms-service';

export function RenterTripsView(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const { trips, tripsError, isLoadingTrips, isRefreshing, refreshAll } = useRenterMarketplace();

  const keyExtractor = useCallback((item: OwnerBooking) => item.id, []);

  const handleSaveCalendar = useCallback(async (item: OwnerBooking) => {
    const start = item.start_date ? new Date(item.start_date) : new Date(Date.now() + 3600_000);
    const end = item.end_date
      ? new Date(item.end_date)
      : new Date(start.getTime() + 4 * 3600_000);
    const res = await addTripToCalendar({
      title: `MyRydeLink Trip: ${item.vehicle_title ?? 'Vehicle Rental'}`,
      startDate: Number.isNaN(start.getTime()) ? new Date() : start,
      endDate: Number.isNaN(end.getTime()) ? new Date(Date.now() + 7200_000) : end,
      location: item.pickup_city ?? 'Tanzania',
      notes: `Booking Ref: ${item.booking_ref ?? item.id} · Status: ${item.status}`,
    });
    Alert.alert(res.saved ? 'Added to Calendar' : 'Calendar', res.message);
  }, []);

  const handleShareSms = useCallback(async (item: OwnerBooking) => {
    const body = `MyRydeLink Trip Update: ${item.vehicle_title ?? 'Vehicle Rental'} (Ref: ${item.booking_ref ?? item.id}), Pickup: ${item.pickup_city ?? 'Tanzania'}, Status: ${item.status.toUpperCase()}.`;
    const res = await sendSmsMessage([], body);
    if (!res.sent) {
      Alert.alert('SMS', res.message);
    }
  }, []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<OwnerBooking>) => (
      <Pressable
        onPress={() => router.push({ pathname: '/bookings/[id]', params: { id: item.id } })}
        style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
      >
        <View style={styles.rowTop}>
          <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
            {item.vehicle_title ?? 'Vehicle Rental'}
          </Text>
          <View style={[styles.statusPill, { backgroundColor: colors.accentMuted }]}>
            <Text style={[styles.statusText, { color: colors.accent }]}>
              {item.status.replace(/_/g, ' ').toUpperCase()}
            </Text>
          </View>
        </View>
        <Text style={[styles.meta, { color: colors.textSecondary }]}>
          Ref: {item.booking_ref ?? '—'}
          {item.pickup_city ? ` · ${item.pickup_city}` : ''}
        </Text>
        <View style={styles.rowTop}>
          <Text style={[styles.amount, { color: colors.textPrimary }]}>
            {formatTzs(item.total_amount_tzs)}
          </Text>
          <Text style={[styles.meta, { color: colors.accent, fontWeight: '700' }]}>
            Agreement, Pay & PIN →
          </Text>
        </View>
        <View style={styles.tripActions}>
          <Pressable
            onPress={() => void handleSaveCalendar(item)}
            style={[styles.tripBtn, { backgroundColor: colors.bgInput, borderColor: colors.border }]}
          >
            <Ionicons name="calendar-outline" size={14} color={colors.textPrimary} />
            <Text style={[styles.tripBtnText, { color: colors.textPrimary }]}>
              {t('renter_add_calendar')}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => void handleShareSms(item)}
            style={[styles.tripBtn, { backgroundColor: colors.bgInput, borderColor: colors.border }]}
          >
            <Ionicons name="chatbox-ellipses-outline" size={14} color={colors.textPrimary} />
            <Text style={[styles.tripBtnText, { color: colors.textPrimary }]}>
              {t('renter_share_sms')}
            </Text>
          </Pressable>
        </View>
      </Pressable>
    ),
    [colors, handleSaveCalendar, handleShareSms, router, t]
  );

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>
          {t('renter_my_trips')}
        </Text>
        <Text style={[styles.count, { color: colors.textSecondary }]}>{trips.length} requests</Text>
      </View>

      {tripsError ? (
        <View
          style={[
            styles.errorBanner,
            { backgroundColor: colors.dangerMuted, borderColor: colors.danger },
          ]}
        >
          <Text style={[styles.meta, { color: colors.dangerText, flex: 1 }]}>{tripsError}</Text>
          <Pressable onPress={refreshAll}>
            <Text style={[styles.meta, { color: colors.dangerText, fontWeight: '800' }]}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      {isLoadingTrips ? (
        <ListSkeleton count={3} />
      ) : (
        <FlatList
          data={trips}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={refreshAll}
              tintColor={colors.accent}
            />
          }
          ListEmptyComponent={
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.bgCard, borderColor: colors.border },
              ]}
            >
              <Ionicons name="briefcase-outline" size={30} color={colors.textMuted} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No trips yet</Text>
              <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                Explore verified vehicles across Tanzania and your bookings will appear here.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: RovantaSpacing.lg,
    paddingTop: RovantaSpacing.md,
    paddingBottom: RovantaSpacing.sm,
  },
  screenTitle: { ...RovantaTypography.title },
  count: { ...RovantaTypography.caption },
  listContent: { padding: RovantaSpacing.lg, paddingBottom: 112, gap: 12 },
  card: { padding: 14, borderRadius: RovantaRadius.md, borderWidth: 1, gap: 5 },
  rowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 14.5, fontWeight: '700', flex: 1 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RovantaRadius.pill },
  statusText: { fontSize: 10, fontWeight: '800' },
  meta: { fontSize: 12 },
  amount: { fontSize: 14.5, fontWeight: '800', marginTop: 2 },
  tripActions: { flexDirection: 'row', gap: 8, marginTop: 6 },
  tripBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
  },
  tripBtnText: { fontSize: 11.5, fontWeight: '700' },
  emptyCard: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: RovantaSpacing.xl,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { fontSize: 15, fontWeight: '700' },
  emptySub: { ...RovantaTypography.caption, textAlign: 'center' },
  errorBanner: {
    marginHorizontal: RovantaSpacing.lg,
    marginBottom: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
