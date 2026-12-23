import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchNotificationsSummary } from '@/features/owner/api/owner-api';
import { mapApiError } from '@/lib/errors';
import { useAuthStore } from '@/store/auth-store';
import type { DriverDashboard } from '../schemas/driver-schemas';
import {
  acceptDriverBookingRequest,
  declineDriverBookingRequest,
  fetchDriverBookings,
  fetchDriverDashboard,
  setDriverAvailabilityRequest,
} from '../api/driver-api';

export function useDriverConsole() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();
  const enabled = Boolean(accessToken);

  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const dashboardQuery = useQuery({
    queryKey: ['driver', 'dashboard'],
    queryFn: ({ signal }) => fetchDriverDashboard(signal),
    enabled,
  });

  const bookingsQuery = useQuery({
    queryKey: ['driver', 'bookings'],
    queryFn: ({ signal }) => fetchDriverBookings(signal),
    enabled,
  });

  const notificationsQuery = useQuery({
    queryKey: ['notifications', 'summary'],
    queryFn: ({ signal }) => fetchNotificationsSummary(signal),
    enabled,
  });

  const availabilityMutation = useMutation({
    mutationFn: async (input: {
      nextOnline: boolean;
      lat?: number;
      lng?: number;
    }) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return setDriverAvailabilityRequest(
        {
          is_available: input.nextOnline,
          location_consent: input.nextOnline ? true : undefined,
          current_lat: input.nextOnline ? input.lat : undefined,
          current_lng: input.nextOnline ? input.lng : undefined,
        },
        controller.signal
      );
    },
    onSuccess: async (updatedProfile) => {
      setAvailabilityError(null);
      queryClient.setQueryData<DriverDashboard>(['driver', 'dashboard'], (prev) => ({
        ...prev,
        profile: {
          ...prev?.profile,
          ...updatedProfile,
          is_available: Boolean(updatedProfile.is_available),
        },
      }));
      await queryClient.invalidateQueries({ queryKey: ['driver', 'dashboard'] });
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setAvailabilityError(mapped.message);
      }
    },
  });

  const decisionMutation = useMutation({
    mutationFn: async (input: { bookingId: string; decision: 'accept' | 'decline' }) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return input.decision === 'accept'
        ? acceptDriverBookingRequest(input.bookingId, controller.signal)
        : declineDriverBookingRequest(input.bookingId, controller.signal);
    },
    onSuccess: async () => {
      setAvailabilityError(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['driver', 'bookings'] }),
        queryClient.invalidateQueries({ queryKey: ['driver', 'dashboard'] }),
      ]);
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setAvailabilityError(mapped.message);
      }
    },
  });

  const allDriverBookings = useMemo(
    () => (bookingsQuery.data ?? []).filter((b) => b.role !== 'customer'),
    [bookingsQuery.data]
  );

  const incomingRequests = useMemo(
    () =>
      allDriverBookings.filter((b) =>
        ['requested', 'pending'].includes(b.status.toLowerCase())
      ),
    [allDriverBookings]
  );

  const isOnline = Boolean(
    dashboardQuery.data?.profile?.is_available ?? dashboardQuery.data?.profile?.is_online
  );
  const earningsTzs =
    dashboardQuery.data?.stats?.total_earnings_tzs ??
    dashboardQuery.data?.total_earnings_tzs ??
    dashboardQuery.data?.profile?.total_earnings_tzs ??
    0;
  const completedTrips =
    dashboardQuery.data?.stats?.completed_trips ??
    dashboardQuery.data?.completed_trips ??
    dashboardQuery.data?.profile?.completed_bookings_count ??
    dashboardQuery.data?.profile?.completed_trips ??
    dashboardQuery.data?.profile?.total_trips ??
    0;
  const ratingAvg =
    dashboardQuery.data?.profile?.rating_avg ??
    dashboardQuery.data?.profile?.rating_average ??
    0;

  const toggleOnline = useCallback(
    (coords?: { latitude: number; longitude: number }) => {
      if (availabilityMutation.isPending) return;
      setAvailabilityError(null);
      availabilityMutation.mutate({
        nextOnline: !isOnline,
        lat: coords?.latitude,
        lng: coords?.longitude,
      });
    },
    [availabilityMutation, isOnline]
  );

  const refresh = useCallback(async () => {
    setAvailabilityError(null);
    setIsManualRefreshing(true);
    try {
      await Promise.all([
        dashboardQuery.refetch(),
        bookingsQuery.refetch(),
        notificationsQuery.refetch(),
      ]);
    } finally {
      setIsManualRefreshing(false);
    }
  }, [dashboardQuery, bookingsQuery, notificationsQuery]);

  const handleRequestDecision = useCallback(
    (bookingId: string, decision: 'accept' | 'decline') => {
      if (decisionMutation.isPending) return;
      setAvailabilityError(null);
      decisionMutation.mutate({ bookingId, decision });
    },
    [decisionMutation]
  );

  return {
    user,
    isOnline,
    earningsTzs,
    completedTrips,
    ratingAvg,
    incomingRequests,
    trips: allDriverBookings,
    unreadNotifications: notificationsQuery.data?.unread_count ?? 0,
    isLoading: dashboardQuery.isLoading || bookingsQuery.isLoading,
    isRefreshing: isManualRefreshing,
    isTogglingOnline: availabilityMutation.isPending,
    busyRequestId: decisionMutation.isPending ? decisionMutation.variables?.bookingId : null,
    availabilityError,
    toggleOnline,
    handleRequestDecision,
    refresh,
  };
}
