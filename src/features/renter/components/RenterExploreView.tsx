import React, { useCallback } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ListSkeleton } from '@/components/ui/SkeletonCard';
import { VehicleImage } from '@/components/ui/VehicleImage';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { HomeHeader } from '@/features/owner/components/HomeHeader';
import { formatTravelScopeBadge } from '@/features/owner/constants/vehicle-options';
import type { OwnerVehicle } from '@/features/owner/schemas/owner-schemas';
import {
  TANZANIA_CITIES,
  useRenterMarketplace,
  type RenterPricingFilter,
} from '@/features/renter/hooks/useRenterMarketplace';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useTranslation } from '@/i18n/useTranslation';
import { formatTzs } from '@/lib/format';

export function RenterExploreView(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { t, language } = useTranslation();
  const isSw = language === 'sw';
  const {
    user,
    search,
    setSearch,
    selectedCity,
    setSelectedCity,
    pricingFilter,
    setPricingFilter,
    vehicles,
    unreadNotifications,
    isLoadingVehicles,
    isRefreshing,
    refreshAll,
  } = useRenterMarketplace();

  const keyExtractor = useCallback((item: OwnerVehicle) => item.id, []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<OwnerVehicle>) => {
      const title =
        item.title || [item.year, item.make, item.model].filter(Boolean).join(' ') || 'Vehicle';

      return (
        <Pressable
          onPress={() =>
            router.push({ pathname: '/renter/vehicle-detail', params: { vehicleId: item.id } })
          }
          style={({ pressed }) => [
            styles.card,
            { backgroundColor: colors.bgCard, borderColor: colors.border },
            pressed && { opacity: 0.85 },
          ]}
          accessibilityRole="button"
          accessibilityLabel={`View ${title}`}
        >
          <VehicleImage
            imageUrl={item.image_url}
            galleryUrls={item.gallery_urls}
            height={176}
            borderRadius={12}
          />
          <View style={styles.body}>
            <View style={styles.titleRow}>
              <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
                {title}
              </Text>
              {item.is_verified ? (
                <Ionicons name="shield-checkmark" size={16} color={colors.success} />
              ) : null}
            </View>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {item.city ?? 'Tanzania'}
              {item.transmission ? ` · ${item.transmission}` : ''}
              {item.seats ? ` · ${item.seats} seats` : ''}
            </Text>

            {/* Travel Area & Flexible Rates Badges */}
            <View style={styles.badgeRow}>
              <View style={[styles.scopeBadge, { backgroundColor: colors.bgInput }]}>
                <Ionicons name="compass-outline" size={11} color={colors.textSecondary} />
                <Text style={[styles.scopeBadgeText, { color: colors.textSecondary }]}>
                  {formatTravelScopeBadge(
                    item.travel_scope,
                    item.city,
                    item.allowed_regions,
                    item.excluded_regions
                  )}
                </Text>
              </View>
              {(item.hourly_rate_tzs ?? 0) > 0 ? (
                <View style={[styles.scopeBadge, { backgroundColor: colors.accentMuted }]}>
                  <Text style={[styles.scopeBadgeText, { color: colors.accent }]}>
                    {formatTzs(item.hourly_rate_tzs ?? 0)}/hr
                  </Text>
                </View>
              ) : null}
              {(item.per_km_rate_tzs ?? 0) > 0 ? (
                <View style={[styles.scopeBadge, { backgroundColor: colors.successMuted }]}>
                  <Text style={[styles.scopeBadgeText, { color: colors.successText }]}>
                    {formatTzs(item.per_km_rate_tzs ?? 0)}/km
                  </Text>
                </View>
              ) : null}
            </View>

            <Text style={[styles.price, { color: colors.textPrimary }]}>
              {formatTzs(item.daily_rate_tzs)}
              <Text style={[styles.perDay, { color: colors.textMuted }]}> / day</Text>
            </Text>
          </View>
        </Pressable>
      );
    },
    [colors]
  );

  const listHeader = (
    <View style={styles.headerStack}>
      <HomeHeader
        fullName={user?.full_name}
        avatarUrl={user?.avatar_url}
        unreadNotifications={unreadNotifications}
        onPressProfile={() => router.push('/(app)/account')}
        onPressNotifications={() => router.push('/notifications')}
      />

      <View style={styles.searchRow}>
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.bgCard, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={t('renter_search_placeholder')}
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.textPrimary }]}
          />
        </View>
        <Pressable
          onPress={() => router.push('/map/nearby')}
          style={[styles.mapBtn, { backgroundColor: colors.accent }]}
          accessibilityRole="button"
          accessibilityLabel="Open nearby map"
        >
          <Ionicons name="map-outline" size={18} color={colors.accentOnPrimary} />
        </Pressable>
      </View>

      {/* Customer Need / Pricing Mode Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {(
          [
            { key: 'all', label: isSw ? 'Zote' : 'All Needs' },
            { key: 'hourly', label: isSw ? 'Kwa Saa' : 'Hourly Rate' },
            { key: 'per_km', label: isSw ? 'Kwa KM / Mizigo' : 'Per-KM / Moving' },
            { key: 'moving', label: isSw ? 'Kuhamisha / Cargo' : 'Moving & Cargo' },
          ] as readonly { key: RenterPricingFilter; label: string }[]
        ).map((f) => {
          const active = pricingFilter === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setPricingFilter(f.key)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.accent : colors.bgCard,
                  borderColor: active ? colors.accent : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? colors.accentOnPrimary : colors.textPrimary },
                ]}
              >
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Destination Region Filter (respects Owner include/exclude limits) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {TANZANIA_CITIES.map((city) => {
          const active = selectedCity === city;
          return (
            <Pressable
              key={city}
              onPress={() => setSelectedCity(city)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.accent : colors.bgCard,
                  borderColor: active ? colors.accent : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? colors.accentOnPrimary : colors.textPrimary },
                ]}
              >
                {city === 'All' ? (isSw ? 'Mikoa Yote' : 'Any Region') : city}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  if (isLoadingVehicles) {
    return (
      <View style={styles.root}>
        <View style={styles.loadingHeader}>{listHeader}</View>
        <ListSkeleton count={3} />
      </View>
    );
  }

  return (
    <FlatList
      data={vehicles}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      ListHeaderComponent={listHeader}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={refreshAll} tintColor={colors.accent} />
      }
      ListEmptyComponent={
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: colors.bgCard, borderColor: colors.border },
          ]}
        >
          <Ionicons name="car-sport-outline" size={30} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No vehicles found</Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            Try another city or search term.
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loadingHeader: { paddingHorizontal: RovantaSpacing.lg, paddingTop: RovantaSpacing.md },
  headerStack: { gap: 12, marginBottom: 4 },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchBar: {
    flex: 1,
    height: 44,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mapBtn: {
    width: 44,
    height: 44,
    borderRadius: RovantaRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInput: { flex: 1, fontSize: 13.5, fontWeight: '500' },
  chipsRow: { gap: 8, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: RovantaRadius.pill,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '700' },
  listContent: { padding: RovantaSpacing.lg, paddingBottom: 112, gap: 14 },
  card: { borderRadius: RovantaRadius.lg, borderWidth: 1, padding: 10, gap: 10 },
  body: { paddingHorizontal: 4, paddingBottom: 4, gap: 3 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 15.5, fontWeight: '800', flex: 1 },
  meta: { fontSize: 12 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 2 },
  scopeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
  },
  scopeBadgeText: { fontSize: 10.5, fontWeight: '700' },
  price: { fontSize: 15, fontWeight: '800', marginTop: 3 },
  perDay: { fontSize: 12, fontWeight: '500' },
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
