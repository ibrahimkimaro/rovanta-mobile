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
] as const;

export function useRenterMarketplace() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const enabled = Boolean(accessToken);

  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('All');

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
  });

  const notificationsQuery = useQuery({
    queryKey: ['notifications', 'summary'],
    queryFn: ({ signal }) => fetchNotificationsSummary(signal),
    enabled,
  });

  const filteredVehicles = useMemo(() => {
    const all = vehiclesQuery.data ?? [];
    const q = search.trim().toLowerCase();
    return all.filter((v) => {
      if (selectedCity !== 'All' && (v.city ?? '').toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      const hay = `${v.title ?? ''} ${v.make ?? ''} ${v.model ?? ''} ${v.city ?? ''} ${v.category ?? ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [vehiclesQuery.data, search, selectedCity]);

  const renterTrips = useMemo(
    () => (bookingsQuery.data ?? []).filter((b) => b.role !== 'owner'),
    [bookingsQuery.data]
  );

  const refreshAll = useCallback(() => {
    void Promise.all([
      vehiclesQuery.refetch(),
      driversQuery.refetch(),
      bookingsQuery.refetch(),
      notificationsQuery.refetch(),
    ]);
  }, [vehiclesQuery, driversQuery, bookingsQuery, notificationsQuery]);

  return {
    user,
    search,
    setSearch,
    selectedCity,
    setSelectedCity,
    vehicles: filteredVehicles,
    drivers: driversQuery.data ?? [],
    trips: renterTrips,
    unreadNotifications: notificationsQuery.data?.unread_count ?? 0,
    isLoadingVehicles: vehiclesQuery.isLoading,
    isLoadingDrivers: driversQuery.isLoading,
    isLoadingTrips: bookingsQuery.isLoading,
    isRefreshing: vehiclesQuery.isRefetching || driversQuery.isRefetching || bookingsQuery.isRefetching,
    refreshAll,
  };
}
