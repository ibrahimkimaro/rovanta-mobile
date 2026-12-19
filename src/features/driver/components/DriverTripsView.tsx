import React, { useCallback } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ListSkeleton } from '@/components/ui/SkeletonCard';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { useDriverConsole } from '@/features/driver/hooks/useDriverConsole';
import type { DriverBooking } from '@/features/driver/schemas/driver-schemas';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { formatTzs } from '@/lib/format';

export function DriverTripsView(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { trips, isLoading, isRefreshing, refresh } = useDriverConsole();

  const keyExtractor = useCallback((item: DriverBooking) => item.id, []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<DriverBooking>) => (
      <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={styles.rowTop}>
          <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
            {item.service_type ?? 'Driver Trip'}
          </Text>
          <View style={[styles.pill, { backgroundColor: colors.accentMuted }]}>
            <Text style={[styles.pillText, { color: colors.accent }]}>
              {item.status.toUpperCase()}
            </Text>
          </View>
        </View>
        <Text style={[styles.meta, { color: colors.textSecondary }]}>
          {item.customer_name ?? 'Passenger'} · {item.booking_ref ?? '—'}
        </Text>
        <Text style={[styles.amount, { color: colors.textPrimary }]}>
          {formatTzs(item.total_amount_tzs)}
        </Text>
      </View>
    ),
    [colors]
  );

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>My Trips</Text>
        <Text style={[styles.count, { color: colors.textSecondary }]}>{trips.length} total</Text>
      </View>

      {isLoading ? (
        <ListSkeleton count={3} />
      ) : (
        <FlatList
          data={trips}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={colors.accent} />
          }
          ListEmptyComponent={
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.bgCard, borderColor: colors.border },
              ]}
            >
              <Ionicons name="navigate-outline" size={30} color={colors.textMuted} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No driver trips yet</Text>
              <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                Accepted and completed driving trips will appear here.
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
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RovantaRadius.pill },
  pillText: { fontSize: 10, fontWeight: '800' },
  meta: { fontSize: 12 },
  amount: { fontSize: 14.5, fontWeight: '800', marginTop: 2 },
  emptyCard: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: RovantaSpacing.xl,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { fontSize: 15, fontWeight: '700' },
  emptySub: { ...RovantaTypography.caption, textAlign: 'center' },
});
