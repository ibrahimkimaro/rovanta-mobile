import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  fetchNotificationsSummary,
  fetchOwnerBookings,
} from '@/features/owner/api/owner-api';
import { useAuthStore } from '@/store/auth-store';
import { fetchDiscoverDrivers, fetchMarketplaceVehicles } from '../api/renter-api';

export const TANZANIA_CITIES = [
  'All',
  'Dar es Salaam',
  'Arusha',
  'Zanzibar',
  'Mwanza',
  'Dodoma',
  'Morogoro',
  'Mbeya',
  'Kilimanjaro',
  'Tanga',
] as const;

export type RenterPricingFilter = 'all' | 'daily' | 'hourly' | 'per_km' | 'moving';

export function useRenterMarketplace() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const enabled = Boolean(accessToken);

  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [pricingFilter, setPricingFilter] = useState<RenterPricingFilter>('all');
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const vehiclesQuery = useQuery({
    queryKey: ['renter', 'vehicles'],
    queryFn: ({ signal }) => fetchMarketplaceVehicles(signal),
    enabled,
  });

  const driversQuery = useQuery({
    queryKey: ['renter', 'drivers'],
    queryFn: ({ signal }) => fetchDiscoverDrivers(signal),
    enabled,
  });

  const bookingsQuery = useQuery({
    queryKey: ['owner', 'bookings'],
    queryFn: ({ signal }) => fetchOwnerBookings(signal),
    enabled,
    refetchInterval: 20_000,
    refetchIntervalInBackground: false,
  });

  const notificationsQuery = useQuery({
    queryKey: ['notifications', 'summary'],
    queryFn: ({ signal }) => fetchNotificationsSummary(signal),
    enabled,
    refetchInterval: 25_000,
    refetchIntervalInBackground: false,
  });

  const filteredVehicles = useMemo(() => {
    const all = vehiclesQuery.data ?? [];
    const q = search.trim().toLowerCase();
    const targetRegion = selectedCity !== 'All' ? selectedCity.toLowerCase() : null;

    return all.filter((v) => {
      // Destination / Region travel-scope filtering
      if (targetRegion) {
        const scope = (v.travel_scope || 'ALL_TANZANIA').toUpperCase();
        const baseCity = (v.city ?? '').trim().toLowerCase();
        const allowed = (v.allowed_regions ?? []).map((r) => r.trim().toLowerCase());
        const excluded = (v.excluded_regions ?? []).map((r) => r.trim().toLowerCase());

        if (scope === 'CITY_ONLY' && baseCity !== targetRegion) {
          return false;
        }
        if (scope === 'INCLUDE_REGIONS' && allowed.length > 0 && !allowed.includes(targetRegion)) {
          return false;
        }
        if (scope === 'EXCLUDE_REGIONS' && excluded.includes(targetRegion)) {
          return false;
        }
      }

      // Customer Pricing Mode / Need filter
      if (pricingFilter !== 'all') {
        const modes = (v.pricing_modes ?? ['daily']).map((m) => m.toLowerCase());
        const cases = (v.use_cases ?? []).map((c) => c.toLowerCase());
        if (pricingFilter === 'hourly' && !(modes.includes('hourly') || (v.hourly_rate_tzs ?? 0) > 0)) {
          return false;
        }
        if (pricingFilter === 'per_km' && !(modes.includes('per_km') || (v.per_km_rate_tzs ?? 0) > 0)) {
          return false;
        }
        if (
          pricingFilter === 'moving' &&
          !(
            cases.some((c) => c.includes('moving') || c.includes('cargo')) ||
            (v.category ?? '').toLowerCase().includes('truck') ||
            (v.category ?? '').toLowerCase().includes('pickup') ||
            (v.category ?? '').toLowerCase().includes('van')
          )
        ) {
          return false;
        }
      }

      if (!q) return true;
      const hay = `${v.title ?? ''} ${v.make ?? ''} ${v.model ?? ''} ${v.city ?? ''} ${v.category ?? ''} ${(v.use_cases ?? []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [vehiclesQuery.data, search, selectedCity, pricingFilter]);

  const renterTrips = useMemo(
    () =>
      (bookingsQuery.data ?? []).filter(
        (b) => (user?.id && b.renter_id === user.id) || b.role !== 'owner'
      ),
    [bookingsQuery.data, user?.id]
  );

  const refreshAll = useCallback(async () => {
    setIsManualRefreshing(true);
    try {
      await Promise.all([
        vehiclesQuery.refetch(),
        driversQuery.refetch(),
        bookingsQuery.refetch(),
        notificationsQuery.refetch(),
      ]);
    } finally {
      setIsManualRefreshing(false);
    }
  }, [vehiclesQuery, driversQuery, bookingsQuery, notificationsQuery]);

  return {
    user,
    search,
    setSearch,
    selectedCity,
    setSelectedCity,
    pricingFilter,
    setPricingFilter,
    vehicles: filteredVehicles,
    drivers: driversQuery.data ?? [],
    trips: renterTrips,
    tripsError: bookingsQuery.error ? (bookingsQuery.error instanceof Error ? bookingsQuery.error.message : 'Could not load bookings') : null,
    unreadNotifications: notificationsQuery.data?.unread_count ?? 0,
    isLoadingVehicles: vehiclesQuery.isLoading,
    isLoadingDrivers: driversQuery.isLoading,
    isLoadingTrips: bookingsQuery.isLoading,
    isRefreshing: isManualRefreshing,
    refreshAll,
  };
}
