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
import { ListSkeleton } from '@/components/ui/SkeletonCard';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { useDriverConsole } from '@/features/driver/hooks/useDriverConsole';
import type { DriverBooking } from '@/features/driver/schemas/driver-schemas';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { formatTzs } from '@/lib/format';

export function DriverRequestsView(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const {
    incomingRequests,
    isLoading,
    isRefreshing,
    busyRequestId,
    availabilityError,
    handleRequestDecision,
    refresh,
  } = useDriverConsole();

  const keyExtractor = useCallback((item: DriverBooking) => item.id, []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<DriverBooking>) => {
      const isBusy = busyRequestId === item.id;

      return (
        <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <View style={styles.rowTop}>
            <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
              {item.service_type ?? 'Driver Hire Request'}
            </Text>
            <View style={[styles.pill, { backgroundColor: colors.warningMuted }]}>
              <Text style={[styles.pillText, { color: colors.warning }]}>
                {item.status.toUpperCase()}
              </Text>
            </View>
          </View>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {item.pickup_location ?? 'Tanzania'}
            {item.dropoff_location ? ` → ${item.dropoff_location}` : ''}
          </Text>
          <Text style={[styles.amount, { color: colors.textPrimary }]}>
            {formatTzs(item.total_amount_tzs)}
          </Text>

          <View style={styles.actionsRow}>
            <Pressable
              onPress={() => handleRequestDecision(item.id, 'accept')}
              disabled={isBusy}
              style={[styles.actionBtn, { backgroundColor: colors.accent }]}
            >
              <Text style={[styles.actionText, { color: colors.accentOnPrimary }]}>
                {isBusy ? 'Saving...' : 'Accept Trip'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => handleRequestDecision(item.id, 'decline')}
              disabled={isBusy}
              style={[
                styles.actionBtn,
                { backgroundColor: colors.dangerMuted, borderWidth: 1, borderColor: colors.danger },
              ]}
            >
              <Text style={[styles.actionText, { color: colors.dangerText }]}>Decline</Text>
            </Pressable>
          </View>
        </View>
      );
    },
    [busyRequestId, colors, handleRequestDecision]
  );

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Trip Requests</Text>
        <Text style={[styles.count, { color: colors.textSecondary }]}>
          {incomingRequests.length} pending
        </Text>
      </View>

      {availabilityError ? (
        <View style={[styles.errBox, { backgroundColor: colors.dangerMuted }]}>
          <Text style={[styles.errText, { color: colors.dangerText }]}>{availabilityError}</Text>
        </View>
      ) : null}

      {isLoading ? (
        <ListSkeleton count={3} />
      ) : (
        <FlatList
          data={incomingRequests}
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
              <Ionicons name="flash-outline" size={30} color={colors.textMuted} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                No incoming requests
              </Text>
              <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                Switch your status to Online on the Console tab to receive hire requests.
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
  errBox: {
    marginHorizontal: RovantaSpacing.lg,
    marginBottom: 6,
    padding: 10,
    borderRadius: RovantaRadius.sm,
  },
  errText: { fontSize: 12, fontWeight: '600' },
  listContent: { padding: RovantaSpacing.lg, paddingBottom: 112, gap: 12 },
  card: { padding: 14, borderRadius: RovantaRadius.md, borderWidth: 1, gap: 5 },
  rowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 14.5, fontWeight: '700', flex: 1 },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RovantaRadius.pill },
  pillText: { fontSize: 10, fontWeight: '800' },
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
    gap: 6,
  },
  emptyTitle: { fontSize: 15, fontWeight: '700' },
  emptySub: { ...RovantaTypography.caption, textAlign: 'center' },
});
