import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RovantaMap, type RovantaMapPin } from '@/components/map/RovantaMap';
import { RovantaRadius, RovantaSpacing } from '@/config/theme';
import { useRenterMarketplace } from '@/features/renter/hooks/useRenterMarketplace';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { cityToCoords, useUserLocation } from '@/hooks/useUserLocation';
import { formatTzs } from '@/lib/format';

type MapFilter = 'all' | 'vehicles' | 'drivers';

export default function NearbyMapScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { coords, hasPermission, refreshLocation } = useUserLocation();
  const { vehicles, drivers } = useRenterMarketplace();
  const [filter, setFilter] = useState<MapFilter>('all');

  const pins = useMemo<RovantaMapPin[]>(() => {
    const out: RovantaMapPin[] = [];

    if (filter === 'all' || filter === 'vehicles') {
      vehicles.forEach((v, idx) => {
        out.push({
          id: `v-${v.id}`,
          title: v.title ?? `${v.make ?? ''} ${v.model ?? ''}`.trim(),
          subtitle: `${formatTzs(v.daily_rate_tzs)}/day · ${v.city ?? 'Tanzania'}`,
          coordinates: cityToCoords(v.city, idx + 1),
          kind: 'vehicle',
        });
      });
    }

    if (filter === 'all' || filter === 'drivers') {
      drivers.forEach((d, idx) => {
        out.push({
          id: `d-${d.id}`,
          title: d.display_name ?? d.full_name ?? 'Pro Driver',
          subtitle: `${d.city ?? 'Tanzania'} · ${d.is_online ? 'Online' : 'Available'}`,
          coordinates: cityToCoords(d.city, idx + 10),
          kind: 'driver',
        });
      });
    }

    return out;
  }, [vehicles, drivers, filter]);

  return (
    <View style={[styles.root, { backgroundColor: colors.bgPrimary }]}>
      <RovantaMap
        center={coords}
        zoom={11}
        markers={pins}
        showUserLocation={hasPermission}
        height={undefined}
        borderRadius={0}
        style={styles.fullMap}
        onPressLocate={() => void refreshLocation()}
      />

      <SafeAreaView style={styles.overlayTop} edges={['top']} pointerEvents="box-none">
        <View style={styles.topRow}>
          <Pressable
            onPress={() => router.back()}
            style={[
              styles.backBtn,
              { backgroundColor: colors.bgCard, borderColor: colors.border },
            ]}
            accessibilityLabel="Back"
          >
            <Ionicons name="arrow-back" size={19} color={colors.textPrimary} />
          </Pressable>

          <View style={styles.chipsRow}>
            {(['all', 'vehicles', 'drivers'] as const).map((key) => {
              const active = filter === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => setFilter(key)}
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
                    {key === 'all' ? 'All' : key === 'vehicles' ? 'Vehicles' : 'Drivers'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </SafeAreaView>

      <View style={styles.overlayBottom} pointerEvents="box-none">
        <View
          style={[
            styles.summaryPill,
            { backgroundColor: colors.bgCard, borderColor: colors.border },
          ]}
        >
          <Ionicons name="location" size={16} color={colors.accent} />
          <Text style={[styles.summaryText, { color: colors.textPrimary }]}>
            Showing {pins.length} live pin{pins.length === 1 ? '' : 's'} across Tanzania
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  fullMap: { flex: 1, borderWidth: 0 },
  overlayTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: RovantaSpacing.lg,
    paddingTop: 8,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsRow: { flexDirection: 'row', gap: 7, flex: 1 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: RovantaRadius.pill,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '700' },
  overlayBottom: {
    position: 'absolute',
    bottom: 28,
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  summaryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: RovantaRadius.pill,
    borderWidth: 1,
  },
  summaryText: { fontSize: 12.5, fontWeight: '700' },
});
