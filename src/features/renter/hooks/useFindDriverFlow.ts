import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { LatLng } from '@/hooks/useUserLocation';
import { cityToCoords, useUserLocation } from '@/hooks/useUserLocation';
import { mapApiError } from '@/lib/errors';
import {
  calculateRouteRequest,
  fetchDiscoverDrivers,
  searchLocationsRequest,
} from '../api/renter-api';
import type { LocationSuggestion, PublicDriver } from '../schemas/renter-schemas';

export interface SelectedPlace {
  label: string;
  city: string;
  coords: LatLng;
}

export function useFindDriverFlow() {
  const queryClient = useQueryClient();
  const { coords: gpsCoords, hasPermission, refreshLocation } = useUserLocation();

  const [pickupText, setPickupText] = useState('Current Location (Dar es Salaam)');
  const [destText, setDestText] = useState('');
  const [pickupPlace, setPickupPlace] = useState<SelectedPlace>({
    label: 'Current Location (Dar es Salaam)',
    city: 'Dar es Salaam',
    coords: gpsCoords,
  });
  const [destPlace, setDestPlace] = useState<SelectedPlace | null>(null);

  const [activeField, setActiveField] = useState<'pickup' | 'dest' | null>(null);
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [searchingPlaces, setSearchingPlaces] = useState(false);

  const [routeCoords, setRouteCoords] = useState<LatLng[]>([]);
  const [routeSummary, setRouteSummary] = useState<{
    distanceKm: number;
    durationMin: number;
  } | null>(null);
  const [drivers, setDrivers] = useState<PublicDriver[]>([]);
  const [showDriversPanel, setShowDriversPanel] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchAbortRef = useRef<AbortController | null>(null);
  const routeAbortRef = useRef<AbortController | null>(null);

  // Sync pickup coords to GPS if user hasn't customized pickup
  useEffect(() => {
    if (pickupText.startsWith('Current Location')) {
      setPickupPlace((prev) => ({ ...prev, coords: gpsCoords }));
    }
  }, [gpsCoords, pickupText]);

  useEffect(() => {
    return () => {
      searchAbortRef.current?.abort();
      routeAbortRef.current?.abort();
    };
  }, []);

  // Debounced live location autocomplete via /api/v1/locations/search
  useEffect(() => {
    const query = activeField === 'pickup' ? pickupText : activeField === 'dest' ? destText : '';
    const trimmed = query.trim();
    if (!activeField || trimmed.length < 2 || trimmed.startsWith('Current Location')) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(() => {
      searchAbortRef.current?.abort();
      const controller = new AbortController();
      searchAbortRef.current = controller;
      setSearchingPlaces(true);
      void searchLocationsRequest(trimmed, controller.signal)
        .then((res) => setSuggestions(res))
        .catch(() => setSuggestions([]))
        .finally(() => setSearchingPlaces(false));
    }, 300);

    return () => clearTimeout(timer);
  }, [activeField, pickupText, destText]);

  const selectSuggestion = useCallback(
    (item: LocationSuggestion) => {
      const label = item.label || item.display_name || item.name || 'Selected Location';
      const place: SelectedPlace = {
        label,
        city: item.city ?? 'Dar es Salaam',
        coords: { latitude: item.lat, longitude: item.lng },
      };
      if (activeField === 'pickup') {
        setPickupPlace(place);
        setPickupText(label);
      } else {
        setDestPlace(place);
        setDestText(label);
      }
      setSuggestions([]);
      setActiveField(null);
    },
    [activeField]
  );

  const findMutation = useMutation({
    mutationFn: async () => {
      const trimmedDest = destText.trim();
      if (!trimmedDest) {
        throw new Error('Enter your destination to calculate the route & find nearby drivers.');
      }

      routeAbortRef.current?.abort();
      const controller = new AbortController();
      routeAbortRef.current = controller;

      // Resolve destination coordinates if user typed a place without tapping a suggestion
      let resolvedDest = destPlace;
      if (!resolvedDest) {
        const matches = await searchLocationsRequest(trimmedDest, controller.signal).catch(() => []);
        if (matches[0]) {
          resolvedDest = {
            label: matches[0].label || matches[0].name || trimmedDest,
            city: matches[0].city ?? 'Dar es Salaam',
            coords: { latitude: matches[0].lat, longitude: matches[0].lng },
          };
        } else {
          resolvedDest = {
            label: trimmedDest,
            city: 'Dar es Salaam',
            coords: cityToCoords(trimmedDest, 3),
          };
        }
        setDestPlace(resolvedDest);
      }

      const [routeRes, nearbyDrivers] = await Promise.all([
        calculateRouteRequest(
          { lat: pickupPlace.coords.latitude, lng: pickupPlace.coords.longitude },
          { lat: resolvedDest.coords.latitude, lng: resolvedDest.coords.longitude },
          controller.signal
        ),
        fetchDiscoverDrivers(controller.signal, {
          lat: pickupPlace.coords.latitude,
          lng: pickupPlace.coords.longitude,
        }),
      ]);

      return { routeRes, nearbyDrivers, resolvedDest };
    },
    onSuccess: ({ routeRes, nearbyDrivers }) => {
      setError(null);
      const rawLine = routeRes.geometry?.coordinates ?? [];
      const lineCoords: LatLng[] = rawLine.map(([lng, lat]) => ({
        latitude: lat,
        longitude: lng,
      }));
      setRouteCoords(lineCoords);
      setRouteSummary({
        distanceKm: routeRes.distance_km,
        durationMin: routeRes.duration_min,
      });
      setDrivers(nearbyDrivers);
      queryClient.setQueryData(['renter', 'drivers'], nearbyDrivers);
      setShowDriversPanel(true);
      setActiveField(null);
      setSuggestions([]);
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setError(mapped.message);
      }
    },
  });

  const handleFindNearbyDrivers = useCallback(() => {
    if (findMutation.isPending) return;
    setError(null);
    findMutation.mutate();
  }, [findMutation]);

  const mapCenter = useMemo<LatLng>(() => {
    if (destPlace && routeCoords.length > 0) {
      return {
        latitude: (pickupPlace.coords.latitude + destPlace.coords.latitude) / 2,
        longitude: (pickupPlace.coords.longitude + destPlace.coords.longitude) / 2,
      };
    }
    if (destPlace) {
      return destPlace.coords;
    }
    return pickupPlace.coords;
  }, [pickupPlace.coords, destPlace, routeCoords.length]);

  return {
    pickupText,
    setPickupText,
    destText,
    setDestText,
    pickupPlace,
    destPlace,
    activeField,
    setActiveField,
    suggestions,
    searchingPlaces,
    selectSuggestion,
    routeCoords,
    routeSummary,
    drivers,
    showDriversPanel,
    setShowDriversPanel,
    error,
    isFinding: findMutation.isPending,
    hasPermission,
    mapCenter,
    refreshLocation,
    handleFindNearbyDrivers,
  };
}
