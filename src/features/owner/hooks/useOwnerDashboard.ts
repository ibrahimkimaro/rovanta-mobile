import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { mapApiError } from '@/lib/errors';
import { useAuthStore } from '@/store/auth-store';
import {
  deleteVehicleRequest,
  fetchNotificationsSummary,
  fetchOwnerBookings,
  fetchOwnerFleet,
  toggleVehicleAvailabilityRequest,
  updateBookingStatusRequest,
} from '../api/owner-api';

export function useOwnerDashboard() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();
  const enabled = Boolean(accessToken);

  const [actionError, setActionError] = useState<string | null>(null);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const fleetQuery = useQuery({
    queryKey: ['owner', 'fleet'],
    queryFn: ({ signal }) => fetchOwnerFleet(signal),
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

  const statusMutation = useMutation({
    mutationFn: async (input: {
      bookingId: string;
      status: 'OWNER_APPROVED' | 'CANCELLED';
    }) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return updateBookingStatusRequest(input.bookingId, input.status, controller.signal);
    },
    onSuccess: async () => {
      setActionError(null);
      await queryClient.invalidateQueries({ queryKey: ['owner', 'bookings'] });
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setActionError(mapped.message);
      }
    },
  });

  const availabilityMutation = useMutation({
    mutationFn: async (input: { vehicleId: string; isAvailable: boolean }) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return toggleVehicleAvailabilityRequest(input.vehicleId, input.isAvailable, controller.signal);
    },
    onSuccess: async () => {
      setActionError(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['owner', 'fleet'] }),
        queryClient.invalidateQueries({ queryKey: ['renter', 'vehicles'] }),
      ]);
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setActionError(mapped.message);
      }
    },
  });

  const deleteVehicleMutation = useMutation({
    mutationFn: async (vehicleId: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return deleteVehicleRequest(vehicleId, controller.signal);
    },
    onSuccess: async () => {
      setActionError(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['owner', 'fleet'] }),
        queryClient.invalidateQueries({ queryKey: ['renter', 'vehicles'] }),
      ]);
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setActionError(mapped.message);
      }
    },
  });

  const fleet = fleetQuery.data ?? [];
  const ownerBookings = useMemo(
    () => (bookingsQuery.data ?? []).filter((b) => !b.role || b.role === 'owner'),
    [bookingsQuery.data]
  );

  const stats = useMemo(() => {
    const activeVehicles = fleet.filter((v) => v.is_available).length;
    const pendingBookings = ownerBookings.filter((b) =>
      ['requested', 'pending'].includes(b.status.toLowerCase())
    ).length;
    const totalRevenueTzs = ownerBookings
      .filter((b) =>
        ['owner_approved', 'ready_for_handover', 'confirmed', 'completed', 'active'].includes(
          b.status.toLowerCase()
        )
      )
      .reduce((sum, b) => sum + b.total_amount_tzs, 0);

    return {
      totalVehicles: fleet.length,
      activeVehicles,
      pendingBookings,
      totalBookings: ownerBookings.length,
      totalRevenueTzs,
    };
  }, [fleet, ownerBookings]);

  const isLoading = fleetQuery.isLoading || bookingsQuery.isLoading;
  const isRefreshing = isManualRefreshing;
  const errorMessage =
    actionError ??
    (fleetQuery.error
      ? mapApiError(fleetQuery.error).message
      : bookingsQuery.error
        ? mapApiError(bookingsQuery.error).message
        : null);

  const refresh = useCallback(async () => {
    setActionError(null);
    setIsManualRefreshing(true);
    try {
      await Promise.all([
        fleetQuery.refetch(),
        bookingsQuery.refetch(),
        notificationsQuery.refetch(),
      ]);
    } finally {
      setIsManualRefreshing(false);
    }
  }, [fleetQuery, bookingsQuery, notificationsQuery]);

  const handleBookingDecision = useCallback(
    (bookingId: string, status: 'OWNER_APPROVED' | 'CANCELLED') => {
      if (statusMutation.isPending) return;
      statusMutation.mutate({ bookingId, status });
    },
    [statusMutation]
  );

  const handleToggleAvailability = useCallback(
    (vehicleId: string, nextAvailable: boolean) => {
      if (availabilityMutation.isPending) return;
      availabilityMutation.mutate({ vehicleId, isAvailable: nextAvailable });
    },
    [availabilityMutation]
  );

  const handleDeleteVehicle = useCallback(
    (vehicleId: string) => {
      if (deleteVehicleMutation.isPending) return;
      deleteVehicleMutation.mutate(vehicleId);
    },
    [deleteVehicleMutation]
  );

  return {
    user,
    fleet,
    bookings: ownerBookings,
    stats,
    unreadNotifications: notificationsQuery.data?.unread_count ?? 0,
    isLoading,
    isRefreshing,
    errorMessage,
    busyBookingId: statusMutation.isPending ? statusMutation.variables?.bookingId : null,
    busyVehicleId: availabilityMutation.isPending
      ? availabilityMutation.variables?.vehicleId
      : deleteVehicleMutation.isPending
        ? deleteVehicleMutation.variables
        : null,
    refresh,
    handleBookingDecision,
    handleToggleAvailability,
    handleDeleteVehicle,
  };
}
