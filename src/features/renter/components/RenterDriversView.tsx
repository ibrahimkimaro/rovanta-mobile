import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { RovantaMap, type RovantaMapPin } from '@/components/map/RovantaMap';
import { BrandButton } from '@/components/ui/BrandButton';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { RovantaRadius } from '@/config/theme';
import { useFindDriverFlow } from '@/features/renter/hooks/useFindDriverFlow';
import type { PublicDriver } from '@/features/renter/schemas/renter-schemas';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { cityToCoords } from '@/hooks/useUserLocation';
import { useTranslation } from '@/i18n/useTranslation';
import { formatTzs } from '@/lib/format';
import { useAuthStore } from '@/store/auth-store';

function buildDirectTopic(a: string, b: string): string {
  return a < b ? `direct:${a}_${b}` : `direct:${b}_${a}`;
}

export function RenterDriversView(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { t } = useTranslation();
  const me = useAuthStore((s) => s.user);
  const f = useFindDriverFlow();

  const mapPins = useMemo<RovantaMapPin[]>(() => {
    const pins: RovantaMapPin[] = [
      {
        id: 'pickup',
        title: f.pickupPlace.label,
        coordinates: f.pickupPlace.coords,
        kind: 'pickup',
      },
    ];

    if (f.destPlace) {
      pins.push({
        id: 'destination',
        title: f.destPlace.label,
        coordinates: f.destPlace.coords,
        kind: 'destination',
      });
    }

    f.drivers.forEach((d, idx) => {
      const coords =
        d.approx_lat !== null && d.approx_lng !== null
          ? { latitude: d.approx_lat, longitude: d.approx_lng }
          : cityToCoords(d.city, idx + 1);
      pins.push({
        id: `drv-${d.id}`,
        title: d.display_name,
        subtitle: d.eta_minutes ? `${d.eta_minutes} min away` : d.city,
        coordinates: coords,
        kind: 'driver',
      });
    });

    return pins;
  }, [f.pickupPlace, f.destPlace, f.drivers]);

  const renderDriver = ({ item }: ListRenderItemInfo<PublicDriver>): React.ReactElement => {
    const peerId = item.user_id || item.id;
    return (
      <View
        style={[
          styles.driverRow,
          { backgroundColor: colors.bgInput, borderColor: colors.border },
        ]}
      >
        <UserAvatar avatarUrl={item.avatar_url} fullName={item.display_name} size={46} />
        <View style={styles.driverInfo}>
          <View style={styles.nameRow}>
            <Text style={[styles.driverName, { color: colors.textPrimary }]} numberOfLines={1}>
              {item.display_name}
            </Text>
            {item.is_verified ? (
              <Ionicons name="shield-checkmark" size={14} color={colors.success} />
            ) : null}
          </View>
          <Text style={[styles.driverMeta, { color: colors.textSecondary }]} numberOfLines={1}>
            ★ {item.rating_avg.toFixed(1)} · {item.city}
            {item.eta_minutes !== null ? ` · ${item.eta_minutes} min` : ''}
          </Text>
          <Text style={[styles.driverPrice, { color: colors.textPrimary }]}>
            {formatTzs(item.daily_rate_tzs)}
          </Text>
        </View>

        <View style={styles.driverActions}>
          {me?.id ? (
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/chat/thread',
                  params: {
                    topic: buildDirectTopic(me.id, peerId),
                    peerName: item.display_name,
                    peerAvatar: item.avatar_url ?? '',
                    peerId,
                  },
                })
              }
              style={[styles.chatBtn, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
              accessibilityLabel="Message driver"
            >
              <Ionicons name="chatbubble-outline" size={15} color={colors.textPrimary} />
            </Pressable>
          ) : null}
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/renter/hire-driver',
                params: {
                  driverId: item.id,
                  driverName: item.display_name,
                  driverAvatar: item.avatar_url ?? '',
                  driverCity: item.city,
                  driverRating: item.rating_avg.toFixed(1),
                  driverRateTzs: String(item.daily_rate_tzs),
                  pickupAddress: f.pickupPlace.label,
                  pickupCity: f.pickupPlace.city,
                  destAddress: f.destPlace?.label ?? f.destText,
                  destCity: f.destPlace?.city ?? f.pickupPlace.city,
                  distanceKm: f.routeSummary ? String(f.routeSummary.distanceKm) : '',
                  durationMin: f.routeSummary ? String(f.routeSummary.durationMin) : '',
                },
              })
            }
            style={[styles.hireBtn, { backgroundColor: colors.accent }]}
          >
            <Text style={[styles.hireBtnText, { color: colors.accentOnPrimary }]}>
              {t('renter_hire')}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.root}>
      {/* Full-Canvas In-App Native Map with Route Polyline */}
      <RovantaMap
        center={f.mapCenter}
        zoom={f.destPlace ? (f.routeCoords.length > 0 ? 12 : 16) : 15}
        markers={mapPins}
        routeCoordinates={f.routeCoords}
        showUserLocation={f.hasPermission}
        height={undefined}
        borderRadius={0}
        controlsBottomOffset={f.showDriversPanel ? 330 : 110}
        style={styles.fullMap}
        onPressLocate={() => void f.refreshLocation()}
      />

      {/* Top Default Solid Card: Pickup, Destination & Find Nearby Drivers */}
      <View style={styles.topOverlay} pointerEvents="box-none">
        <View
          style={[
            styles.card,
            { backgroundColor: colors.bgCard, borderColor: colors.border },
          ]}
        >
          <View style={styles.inputGroup}>
            <View
              style={[
                styles.inputRow,
                { backgroundColor: colors.bgInput, borderColor: colors.border },
              ]}
            >
              <View style={[styles.dot, { backgroundColor: colors.success }]} />
              <TextInput
                value={f.pickupText}
                onChangeText={(txt) => {
                  f.setPickupText(txt);
                  f.setActiveField('pickup');
                }}
                onFocus={() => f.setActiveField('pickup')}
                placeholder={t('renter_pickup_placeholder')}
                placeholderTextColor={colors.textMuted}
                style={[styles.input, { color: colors.textPrimary }]}
              />
            </View>

            <View
              style={[
                styles.inputRow,
                { backgroundColor: colors.bgInput, borderColor: colors.border },
              ]}
            >
              <View style={[styles.dot, { backgroundColor: colors.danger }]} />
              <TextInput
                value={f.destText}
                onChangeText={(txt) => {
                  f.setDestText(txt);
                  f.setActiveField('dest');
                }}
                onFocus={() => f.setActiveField('dest')}
                placeholder={t('renter_dest_placeholder')}
                placeholderTextColor={colors.textMuted}
                style={[styles.input, { color: colors.textPrimary }]}
              />
              {f.destText.length > 0 ? (
                <Pressable onPress={() => f.setDestText('')} hitSlop={8}>
                  <Ionicons name="close-circle" size={16} color={colors.textMuted} />
                </Pressable>
              ) : null}
            </View>
          </View>

          {/* Live Location Autocomplete Suggestions */}
          {f.searchingPlaces ? (
            <View style={styles.searchingRow}>
              <ActivityIndicator size="small" color={colors.accent} />
              <Text style={[styles.searchingText, { color: colors.textSecondary }]}>
                Searching Tanzania places...
              </Text>
            </View>
          ) : f.suggestions.length > 0 ? (
            <View style={[styles.suggestionsBox, { borderColor: colors.border }]}>
              {f.suggestions.map((item, idx) => {
                const rawLabel = item.label || item.display_name || item.name || 'Place';
                const parts = rawLabel.split(',').map((p) => p.trim()).filter(Boolean);
                const primaryName = parts[0] || rawLabel;
                const secondaryDetail =
                  parts.length > 1 ? parts.slice(1).join(', ') : item.city || 'Tanzania';
                return (
                  <Pressable
                    key={`${item.lat}-${item.lng}-${idx}`}
                    onPress={() => f.selectSuggestion(item)}
                    style={[
                      styles.suggestionRow,
                      idx > 0 && { borderTopWidth: 1, borderTopColor: colors.borderSubtle },
                    ]}
                  >
                    <Ionicons name="location-outline" size={16} color={colors.accent} />
                    <View style={styles.suggestionTextWrap}>
                      <Text
                        style={[styles.suggestionText, { color: colors.textPrimary }]}
                        numberOfLines={1}
                      >
                        {primaryName}
                      </Text>
                      <Text
                        style={[styles.suggestionSub, { color: colors.textSecondary }]}
                        numberOfLines={1}
                      >
                        {secondaryDetail}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {f.error ? (
            <Text style={[styles.errText, { color: colors.danger }]}>{f.error}</Text>
          ) : null}

          <View style={styles.dualBtnRow}>
            <BrandButton
              label={t('renter_find_nearby')}
              icon="locate-outline"
              variant="secondary"
              onPress={f.handleFindNearbyDrivers}
              loading={f.isFinding}
              compact
              style={styles.flexBtn}
            />
            <BrandButton
              label={t('renter_find_driver')}
              icon="arrow-forward"
              onPress={() =>
                router.push({
                  pathname: '/renter/hire-driver',
                  params: {
                    pickupAddress: f.pickupPlace.label,
                    pickupCity: f.pickupPlace.city,
                    destAddress: f.destPlace?.label ?? f.destText,
                    destCity: f.destPlace?.city ?? f.pickupPlace.city,
                    distanceKm: f.routeSummary ? String(f.routeSummary.distanceKm) : '',
                    durationMin: f.routeSummary ? String(f.routeSummary.durationMin) : '',
                  },
                })
              }
              disabled={f.isFinding}
              compact
              style={styles.flexBtn}
            />
          </View>
        </View>
      </View>

      {/* Bottom Default Solid Panel: Calculated Route Summary + Nearby Drivers List */}
      {f.showDriversPanel ? (
        <View style={styles.bottomOverlay} pointerEvents="box-none">
          <View
            style={[
              styles.driversCard,
              { backgroundColor: colors.bgCard, borderColor: colors.border },
            ]}
          >
            <View style={styles.panelHeader}>
              <View>
                <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>
                  Nearby Drivers ({f.drivers.length})
                </Text>
                {f.routeSummary ? (
                  <Text style={[styles.routeMeta, { color: colors.textSecondary }]}>
                    Shortest Route: {f.routeSummary.distanceKm} km · ~{f.routeSummary.durationMin}{' '}
                    min
                  </Text>
                ) : null}
              </View>
              <Pressable onPress={() => f.setShowDriversPanel(false)} hitSlop={8}>
                <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
              </Pressable>
            </View>

            {f.drivers.length === 0 ? (
              <View style={styles.emptyDrivers}>
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No online drivers nearby right now. Tap below to request Auto-Match.
                </Text>
                <BrandButton
                  label="Request Auto-Match Driver"
                  onPress={() =>
                    router.push({
                      pathname: '/renter/hire-driver',
                      params: {
                        pickupAddress: f.pickupPlace.label,
                        pickupCity: f.pickupPlace.city,
                        destAddress: f.destPlace?.label ?? f.destText,
                        destCity: f.destPlace?.city ?? f.pickupPlace.city,
                      },
                    })
                  }
                  compact
                />
              </View>
            ) : (
              <FlatList
                data={f.drivers}
                keyExtractor={(item) => item.id}
                renderItem={renderDriver}
                style={styles.driversList}
                contentContainerStyle={styles.driversListContent}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, position: 'relative' },
  fullMap: { flex: 1, borderWidth: 0 },
  topOverlay: {
    position: 'absolute',
    top: 10,
    left: 14,
    right: 14,
  },
  card: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: 12,
    gap: 9,
  },
  inputGroup: { gap: 7 },
  inputRow: {
    height: 41,
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  input: { flex: 1, fontSize: 13.5, fontWeight: '500' },
  searchingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  searchingText: { fontSize: 12 },
  suggestionsBox: { borderRadius: 10, borderWidth: 1, overflow: 'hidden' },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 9,
    paddingHorizontal: 10,
  },
  suggestionTextWrap: { flex: 1, gap: 1 },
  suggestionText: { fontSize: 12.5, fontWeight: '700' },
  suggestionSub: { fontSize: 11 },
  errText: { fontSize: 12, fontWeight: '600' },
  dualBtnRow: { flexDirection: 'row', gap: 8 },
  flexBtn: { flex: 1 },
  bottomOverlay: {
    position: 'absolute',
    bottom: 94,
    left: 14,
    right: 14,
  },
  driversCard: {
    borderRadius: RovantaRadius.xl,
    borderWidth: 1,
    padding: 13,
    gap: 10,
    maxHeight: 265,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  panelTitle: { fontSize: 14.5, fontWeight: '800' },
  routeMeta: { fontSize: 11.5, fontWeight: '600', marginTop: 1 },
  driversList: { flexGrow: 0 },
  driversListContent: { gap: 8 },
  driverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  driverInfo: { flex: 1, gap: 2 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  driverName: { fontSize: 13.5, fontWeight: '700' },
  driverMeta: { fontSize: 11.5 },
  driverPrice: { fontSize: 12.5, fontWeight: '800' },
  driverActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chatBtn: {
    width: 34,
    height: 34,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hireBtn: {
    height: 34,
    paddingHorizontal: 13,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hireBtnText: { fontSize: 12, fontWeight: '800' },
  emptyDrivers: { gap: 10, paddingVertical: 4 },
  emptyText: { fontSize: 12.5, textAlign: 'center' },
});
