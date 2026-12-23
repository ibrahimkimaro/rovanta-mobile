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
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ListSkeleton } from '@/components/ui/SkeletonCard';
import { VehicleImage } from '@/components/ui/VehicleImage';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { useOwnerDashboard } from '@/features/owner/hooks/useOwnerDashboard';
import type { OwnerVehicle } from '@/features/owner/schemas/owner-schemas';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useTranslation } from '@/i18n/useTranslation';
import { formatTzs } from '@/lib/format';
import { sendSmsMessage } from '@/lib/sms-service';
import { useAuthStore } from '@/store/auth-store';

export function OwnerFleetView(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const {
    fleet,
    isLoading,
    isRefreshing,
    busyVehicleId,
    errorMessage,
    refresh,
    handleToggleAvailability,
    handleDeleteVehicle,
  } = useOwnerDashboard();

  const keyExtractor = useCallback((item: OwnerVehicle) => item.id, []);

  const confirmDelete = useCallback(
    (vehicle: OwnerVehicle) => {
      const name = vehicle.title ?? 'this vehicle';
      Alert.alert(
        'Delete Vehicle?',
        `Remove "${name}" from your MyRydeLink fleet? This cannot be undone.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => handleDeleteVehicle(vehicle.id),
          },
        ]
      );
    },
    [handleDeleteVehicle]
  );

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<OwnerVehicle>) => {
      const displayName =
        item.title || [item.year, item.make, item.model].filter(Boolean).join(' ') || 'Vehicle';
      const isBusy = busyVehicleId === item.id;

      return (
        <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <VehicleImage
            imageUrl={item.image_url}
            galleryUrls={item.gallery_urls}
            height={168}
            borderRadius={12}
          />
          <View style={styles.cardBody}>
            <View style={styles.topRow}>
              <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
                {displayName}
              </Text>
              <View
                style={[
                  styles.badge,
                  { backgroundColor: item.is_available ? colors.successMuted : colors.warningMuted },
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    { color: item.is_available ? colors.successText : colors.warning },
                  ]}
                >
                  {item.is_available ? t('live') : t('paused')}
                </Text>
              </View>
            </View>

            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {item.plate_number ?? 'No plate'} · {item.city ?? 'Tanzania'}
              {item.seats ? ` · ${item.seats} seats` : ''}
            </Text>

            <View style={styles.bottomRow}>
              <Text style={[styles.price, { color: colors.textPrimary }]}>
                {formatTzs(item.daily_rate_tzs)}
                <Text style={[styles.perDay, { color: colors.textMuted }]}> / day</Text>
              </Text>
              {item.is_verified ? (
                <View style={styles.verifiedRow}>
                  <Ionicons name="shield-checkmark" size={14} color={colors.success} />
                  <Text style={[styles.verifiedText, { color: colors.successText }]}>Verified</Text>
                </View>
              ) : null}
            </View>

            <View style={[styles.actionsRow, { borderTopColor: colors.borderSubtle }]}>
              <Pressable
                onPress={() =>
                  router.push({ pathname: '/owner/vehicle-form', params: { vehicleId: item.id } })
                }
                disabled={isBusy}
                style={[styles.actionBtn, { backgroundColor: colors.bgInput, borderColor: colors.border }]}
              >
                <Ionicons name="create-outline" size={15} color={colors.textPrimary} />
                <Text style={[styles.actionText, { color: colors.textPrimary }]}>{t('edit')}</Text>
              </Pressable>

              <Pressable
                onPress={() => handleToggleAvailability(item.id, !item.is_available)}
                disabled={isBusy}
                style={[styles.actionBtn, { backgroundColor: colors.bgInput, borderColor: colors.border }]}
              >
                <Ionicons
                  name={item.is_available ? 'pause-circle-outline' : 'play-circle-outline'}
                  size={15}
                  color={colors.textPrimary}
                />
                <Text style={[styles.actionText, { color: colors.textPrimary }]}>
                  {isBusy ? '...' : item.is_available ? 'Pause' : 'Go Live'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => confirmDelete(item)}
                disabled={isBusy}
                style={[styles.deleteBtn, { backgroundColor: colors.dangerMuted }]}
                accessibilityLabel="Delete vehicle"
              >
                <Ionicons name="trash-outline" size={16} color={colors.danger} />
              </Pressable>
            </View>
          </View>
        </View>
      );
    },
    [busyVehicleId, colors, confirmDelete, handleToggleAvailability]
  );

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>My Fleet</Text>
          <Text style={[styles.count, { color: colors.textSecondary }]}>
            {fleet.length} vehicle{fleet.length === 1 ? '' : 's'}
          </Text>
        </View>
        <View style={styles.headerActions}>
          {user?.id ? (
            <>
              <Pressable
                onPress={() => {
                  const link = `https://rovanta-kappa.vercel.app/owners/${user.id}`;
                  void Clipboard.setStringAsync(link);
                  Alert.alert('Fleet Link Copied', link);
                }}
                style={[styles.iconActionBtn, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
                accessibilityLabel="Copy public fleet link"
              >
                <Ionicons name="copy-outline" size={16} color={colors.textPrimary} />
              </Pressable>
              <Pressable
                onPress={() => {
                  const link = `https://rovanta-kappa.vercel.app/owners/${user.id}`;
                  void sendSmsMessage(
                    [],
                    `View my verified MyRydeLink vehicle fleet and book directly: ${link}`
                  );
                }}
                style={[styles.iconActionBtn, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
                accessibilityLabel="Share fleet via SMS"
              >
                <Ionicons name="share-outline" size={16} color={colors.textPrimary} />
              </Pressable>
            </>
          ) : null}
          <Pressable
            onPress={() => router.push('/owner/vehicle-form')}
            style={[styles.addBtn, { backgroundColor: colors.accent }]}
            accessibilityRole="button"
            accessibilityLabel="Add new vehicle"
          >
            <Ionicons name="add" size={18} color={colors.accentOnPrimary} />
            <Text style={[styles.addBtnText, { color: colors.accentOnPrimary }]}>{t('add')}</Text>
          </Pressable>
        </View>
      </View>

      {errorMessage ? (
        <View style={[styles.errBanner, { backgroundColor: colors.dangerMuted }]}>
          <Text style={[styles.errText, { color: colors.dangerText }]}>{errorMessage}</Text>
        </View>
      ) : null}

      {isLoading ? (
        <ListSkeleton count={3} />
      ) : (
        <FlatList
          data={fleet}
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
              <Ionicons name="car-outline" size={32} color={colors.textMuted} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                No vehicles listed yet
              </Text>
              <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                Tap "Add Vehicle" above to publish your first car with photos and daily TZS pricing.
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: RovantaSpacing.lg,
    paddingTop: RovantaSpacing.md,
    paddingBottom: RovantaSpacing.sm,
  },
  screenTitle: { ...RovantaTypography.title },
  count: { ...RovantaTypography.caption, marginTop: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  iconActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: RovantaRadius.pill,
  },
  addBtnText: { fontSize: 12.5, fontWeight: '800' },
  errBanner: {
    marginHorizontal: RovantaSpacing.lg,
    marginBottom: 6,
    padding: 10,
    borderRadius: RovantaRadius.sm,
  },
  errText: { fontSize: 12, fontWeight: '600' },
  listContent: { padding: RovantaSpacing.lg, paddingBottom: 112, gap: 14 },
  card: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: 10,
    gap: 10,
  },
  cardBody: { paddingHorizontal: 4, paddingBottom: 2, gap: 4 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 15.5, fontWeight: '800', flex: 1 },
  meta: { fontSize: 12 },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  price: { fontSize: 15, fontWeight: '800' },
  perDay: { fontSize: 12, fontWeight: '500' },
  badge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: RovantaRadius.pill },
  badgeText: { fontSize: 10.5, fontWeight: '700' },
  verifiedRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verifiedText: { fontSize: 11.5, fontWeight: '700' },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  actionBtn: {
    flex: 1,
    height: 36,
    borderRadius: 9,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  actionText: { fontSize: 12, fontWeight: '700' },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
