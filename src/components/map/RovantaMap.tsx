import React, { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { AppleMaps, GoogleMaps } from 'expo-maps';
import { Ionicons } from '@expo/vector-icons';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { RovantaRadius } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import type { LatLng } from '@/hooks/useUserLocation';

export interface RovantaMapPin {
  id: string;
  title: string;
  subtitle?: string;
  coordinates: LatLng;
  kind?: 'vehicle' | 'driver' | 'pickup' | 'destination';
}

interface RovantaMapProps {
  center: LatLng;
  zoom?: number;
  markers?: readonly RovantaMapPin[];
  routeCoordinates?: readonly LatLng[];
  showUserLocation?: boolean;
  height?: number;
  borderRadius?: number;
  controlsBottomOffset?: number;
  style?: ViewStyle;
  onPressExpand?: () => void;
  onPressLocate?: () => void;
}

export function RovantaMap({
  center,
  zoom = 12,
  markers = [],
  routeCoordinates = [],
  showUserLocation = true,
  height = 200,
  borderRadius = RovantaRadius.lg,
  controlsBottomOffset = 10,
  style,
  onPressExpand,
  onPressLocate,
}: RovantaMapProps): React.ReactElement {
  const { colors, isDark } = useRovantaTheme();
  const [mapLayer, setMapLayer] = useState<'standard' | 'hybrid'>('standard');

  const appleMarkers = useMemo<AppleMaps.Marker[]>(
    () =>
      markers.map((m) => ({
        id: m.id,
        title: m.title,
        coordinates: m.coordinates,
        systemImage:
          m.kind === 'pickup'
            ? 'smallcircle.filled.circle.fill'
            : m.kind === 'destination'
              ? 'flag.fill'
              : m.kind === 'driver'
                ? 'person.circle.fill'
                : 'car.fill',
        tintColor:
          m.kind === 'pickup'
            ? '#10B981'
            : m.kind === 'destination'
              ? '#E11D48'
              : m.kind === 'driver'
                ? '#10B981'
                : '#0A0A0A',
      })),
    [markers]
  );

  const googleMarkers = useMemo<GoogleMaps.Marker[]>(
    () =>
      markers.map((m) => ({
        id: m.id,
        title: m.title,
        snippet: m.subtitle,
        coordinates: m.coordinates,
        showCallout: true,
      })),
    [markers]
  );

  const routeColor = isDark ? '#FFFFFF' : '#0A0A0A';

  const polylines = useMemo(
    () =>
      routeCoordinates.length >= 2
        ? [
            {
              id: 'active-route',
              coordinates: [...routeCoordinates],
              color: routeColor,
              width: 5,
            },
          ]
        : [],
    [routeCoordinates, routeColor]
  );

  const containerStyle = [
    styles.container,
    { height, borderRadius, borderColor: colors.border, backgroundColor: colors.bgCard },
    style,
  ];

  if (Platform.OS === 'web') {
    return (
      <View style={containerStyle}>
        <View style={styles.webFallback}>
          <Ionicons name="map-outline" size={28} color={colors.textMuted} />
          <Text style={[styles.webText, { color: colors.textSecondary }]}>
            Native Map View ({markers.length} pins) · Open on iOS or Android
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={containerStyle}>
      {Platform.OS === 'ios' ? (
        <AppleMaps.View
          style={StyleSheet.absoluteFill}
          colorScheme={isDark ? AppleMaps.MapColorScheme.DARK : AppleMaps.MapColorScheme.LIGHT}
          cameraPosition={{ coordinates: center, zoom }}
          markers={appleMarkers}
          polylines={polylines}
          properties={{
            mapType:
              mapLayer === 'hybrid'
                ? AppleMaps.MapType.HYBRID
                : AppleMaps.MapType.STANDARD,
            elevation: AppleMaps.MapStyleElevation.REALISTIC,
            pointsOfInterest: { excluding: [] },
            selectionEnabled: true,
            isMyLocationEnabled: showUserLocation,
            isTrafficEnabled: true,
          }}
          uiSettings={{
            compassEnabled: true,
            scaleBarEnabled: true,
            togglePitchEnabled: true,
            myLocationButtonEnabled: false,
          }}
        />
      ) : (
        <GoogleMaps.View
          style={StyleSheet.absoluteFill}
          colorScheme={isDark ? GoogleMaps.MapColorScheme.DARK : GoogleMaps.MapColorScheme.LIGHT}
          cameraPosition={{ coordinates: center, zoom }}
          markers={googleMarkers}
          polylines={polylines}
          properties={{
            mapType:
              mapLayer === 'hybrid'
                ? GoogleMaps.MapType.HYBRID
                : GoogleMaps.MapType.NORMAL,
            isBuildingEnabled: true,
            isIndoorEnabled: true,
            selectionEnabled: true,
            isMyLocationEnabled: showUserLocation,
            isTrafficEnabled: true,
          }}
          uiSettings={{
            compassEnabled: true,
            scaleBarEnabled: true,
            indoorLevelPickerEnabled: true,
            tiltGesturesEnabled: true,
            rotationGesturesEnabled: true,
            zoomGesturesEnabled: true,
            scrollGesturesEnabled: true,
            myLocationButtonEnabled: false,
            zoomControlsEnabled: false,
          }}
        />
      )}

      {/* Floating Liquid Glass Map Controls */}
      <View style={[styles.controls, { bottom: controlsBottomOffset }]}>
        <GlassSurface interactive style={styles.ctrlGlass}>
          <Pressable
            onPress={() => setMapLayer((prev) => (prev === 'standard' ? 'hybrid' : 'standard'))}
            style={[
              styles.ctrlBtn,
              mapLayer === 'hybrid' && { backgroundColor: colors.accent },
            ]}
            accessibilityLabel="Switch map view between street and satellite"
          >
            <Ionicons
              name="layers-outline"
              size={17}
              color={mapLayer === 'hybrid' ? colors.accentOnPrimary : colors.textPrimary}
            />
          </Pressable>
        </GlassSurface>
        {onPressLocate ? (
          <GlassSurface interactive style={styles.ctrlGlass}>
            <Pressable
              onPress={onPressLocate}
              style={styles.ctrlBtn}
              accessibilityLabel="Center on my location"
            >
              <Ionicons name="locate" size={17} color={colors.textPrimary} />
            </Pressable>
          </GlassSurface>
        ) : null}
        {onPressExpand ? (
          <GlassSurface interactive style={styles.ctrlGlass}>
            <Pressable
              onPress={onPressExpand}
              style={styles.ctrlBtn}
              accessibilityLabel="Expand full-screen map"
            >
              <Ionicons name="expand-outline" size={17} color={colors.textPrimary} />
            </Pressable>
          </GlassSurface>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    borderWidth: 1,
    position: 'relative',
  },
  webFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
  },
  webText: { fontSize: 12.5, fontWeight: '600', textAlign: 'center' },
  controls: {
    position: 'absolute',
    right: 10,
    gap: 8,
  },
  ctrlGlass: {
    borderRadius: 11,
  },
  ctrlBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
