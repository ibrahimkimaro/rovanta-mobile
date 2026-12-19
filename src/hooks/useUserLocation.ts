import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Location from 'expo-location';

export interface LatLng {
  latitude: number;
  longitude: number;
}

export const DAR_ES_SALAAM: LatLng = {
  latitude: -6.7924,
  longitude: 39.2083,
};

const TANZANIA_CITY_COORDS: Record<string, LatLng> = {
  'dar es salaam': { latitude: -6.7924, longitude: 39.2083 },
  arusha: { latitude: -3.3869, longitude: 36.683 },
  zanzibar: { latitude: -6.1659, longitude: 39.2026 },
  mwanza: { latitude: -2.5164, longitude: 32.9175 },
  dodoma: { latitude: -6.163, longitude: 35.7516 },
  mbeya: { latitude: -8.9094, longitude: 33.4608 },
  tanga: { latitude: -5.0689, longitude: 39.0988 },
  morogoro: { latitude: -6.8278, longitude: 37.6591 },
  moshi: { latitude: -3.3349, longitude: 37.3404 },
};

export function cityToCoords(city?: string | null, seedOffset = 0): LatLng {
  const key = (city ?? '').trim().toLowerCase();
  const base = TANZANIA_CITY_COORDS[key] ?? DAR_ES_SALAAM;
  if (seedOffset === 0) return base;
  // Deterministic slight spread so multiple markers in the same city don't overlap identically
  const angle = (seedOffset * 137.5 * Math.PI) / 180;
  const radius = 0.008 + (seedOffset % 4) * 0.004;
  return {
    latitude: base.latitude + Math.cos(angle) * radius,
    longitude: base.longitude + Math.sin(angle) * radius,
  };
}

export function useUserLocation() {
  const [coords, setCoords] = useState<LatLng>(DAR_ES_SALAAM);
  const [hasPermission, setHasPermission] = useState(false);
  const [loading, setLoading] = useState(false);

  const refreshLocation = useCallback(async () => {
    if (Platform.OS === 'web') return;
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setHasPermission(false);
        return;
      }
      setHasPermission(true);
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setCoords({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
    } catch (err: unknown) {
      console.warn('[location] Could not read GPS position:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshLocation();
  }, [refreshLocation]);

  return {
    coords,
    hasPermission,
    loading,
    refreshLocation,
  };
}
