import React, { useCallback } from 'react';
import {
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
import { useOwnerDashboard } from '@/features/owner/hooks/useOwnerDashboard';
import type { OwnerBooking } from '@/features/owner/schemas/owner-schemas';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { formatTzs } from '@/lib/format';

export function OwnerBookingsView(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const router = useRouter();
  const { bookings, isLoading, isRefreshing, busyBookingId, refresh, handleBookingDecision } =
    useOwnerDashboard();

  const keyExtractor = useCallback((item: OwnerBooking) => item.id, []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<OwnerBooking>) => {
      const isPending = ['requested', 'pending'].includes(item.status.toLowerCase());
      const isBusy = busyBookingId === item.id;

      return (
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
            {item.renter_name ?? 'Customer'} · {item.booking_ref ?? '—'}
          </Text>
          {item.start_date && item.end_date ? (
            <Text style={[styles.meta, { color: colors.textMuted }]}>
              {item.start_date} → {item.end_date}
            </Text>
          ) : null}
          <View style={styles.rowTop}>
            <Text style={[styles.amount, { color: colors.textPrimary }]}>
              {formatTzs(item.total_amount_tzs)}
            </Text>
            <Text style={[styles.meta, { color: colors.accent, fontWeight: '700' }]}>
              Open Agreement & Payment →
            </Text>
          </View>

          {isPending ? (
            <View style={styles.actionsRow}>
              <Pressable
                onPress={() => handleBookingDecision(item.id, 'OWNER_APPROVED')}
                disabled={isBusy}
                style={[styles.actionBtn, { backgroundColor: colors.accent }]}
              >
                <Text style={[styles.actionText, { color: colors.accentOnPrimary }]}>
                  {isBusy ? 'Saving...' : 'Approve'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => handleBookingDecision(item.id, 'CANCELLED')}
                disabled={isBusy}
                style={[
                  styles.actionBtn,
                  { backgroundColor: colors.dangerMuted, borderWidth: 1, borderColor: colors.danger },
                ]}
              >
                <Text style={[styles.actionText, { color: colors.dangerText }]}>Decline</Text>
              </Pressable>
            </View>
          ) : null}
        </Pressable>
      );
    },
    [busyBookingId, colors, handleBookingDecision, router]
  );

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Bookings</Text>
        <Text style={[styles.count, { color: colors.textSecondary }]}>{bookings.length} total</Text>
      </View>

      {isLoading ? (
        <ListSkeleton count={4} />
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={refresh}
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
              <Ionicons name="calendar-outline" size={30} color={colors.textMuted} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                No rental requests yet
              </Text>
              <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                Incoming renter requests will appear here for one-tap approval.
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
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  actionBtn: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: { fontSize: 12.5, fontWeight: '700' },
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
