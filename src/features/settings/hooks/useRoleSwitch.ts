import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import {
  fetchDriverBookings,
  fetchDriverDashboard,
} from '@/features/driver/api/driver-api';
import {
  fetchNotificationsSummary,
  fetchOwnerBookings,
  fetchOwnerFleet,
} from '@/features/owner/api/owner-api';
import {
  fetchDiscoverDrivers,
  fetchMarketplaceVehicles,
} from '@/features/renter/api/renter-api';
import { mapApiError } from '@/lib/errors';
import { useAuthStore } from '@/store/auth-store';
import type { AccountRole } from '@/features/auth/schemas/auth-schemas';
import { activateRoleRequest, switchRoleRequest } from '../api/settings-api';

export function useRoleSwitch() {
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const queryClient = useQueryClient();

  const [roleError, setRoleError] = useState<string | null>(null);
  const [roleNotice, setRoleNotice] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const enabledRoles = user?.enabled_roles ?? (user?.account_type ? [user.account_type] : []);
  const activeRole = user?.account_type ?? 'individual';

  const mutation = useMutation({
    mutationFn: async (targetRole: AccountRole) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const isEnabled = enabledRoles.includes(targetRole);
      const updatedUser = isEnabled
        ? await switchRoleRequest(targetRole, controller.signal)
        : await activateRoleRequest(
            {
              role: targetRole,
              business_name: user?.business_name ?? undefined,
              tin_number: user?.tin_number ?? undefined,
            },
            controller.signal
          );

      await updateUser(updatedUser);

      // Preload target workspace data while the switch overlay is visible so home opens instantly
      const preloadJobs: Promise<unknown>[] = [
        queryClient.fetchQuery({
          queryKey: ['notifications', 'summary'],
          queryFn: ({ signal }) => fetchNotificationsSummary(signal),
        }),
      ];

      if (targetRole === 'business') {
        preloadJobs.push(
          queryClient.fetchQuery({
            queryKey: ['owner', 'fleet'],
            queryFn: ({ signal }) => fetchOwnerFleet(signal),
          }),
          queryClient.fetchQuery({
            queryKey: ['owner', 'bookings'],
            queryFn: ({ signal }) => fetchOwnerBookings(signal),
          })
        );
      } else if (targetRole === 'driver') {
        preloadJobs.push(
          queryClient.fetchQuery({
            queryKey: ['driver', 'dashboard'],
            queryFn: ({ signal }) => fetchDriverDashboard(signal),
          }),
          queryClient.fetchQuery({
            queryKey: ['driver', 'bookings'],
            queryFn: ({ signal }) => fetchDriverBookings(signal),
          })
        );
      } else {
        preloadJobs.push(
          queryClient.fetchQuery({
            queryKey: ['renter', 'vehicles'],
            queryFn: ({ signal }) => fetchMarketplaceVehicles(signal),
          }),
          queryClient.fetchQuery({
            queryKey: ['renter', 'drivers'],
            queryFn: ({ signal }) => fetchDiscoverDrivers(signal),
          }),
          queryClient.fetchQuery({
            queryKey: ['owner', 'bookings'],
            queryFn: ({ signal }) => fetchOwnerBookings(signal),
          })
        );
      }

      await Promise.allSettled(preloadJobs);

      return updatedUser;
    },
    onSuccess: (updatedUser) => {
      setRoleError(null);
      const label =
        updatedUser.account_type === 'business'
          ? 'Vehicle Owner'
          : updatedUser.account_type === 'driver'
            ? 'Pro Driver'
            : 'Renter';
      setRoleNotice(`Switched workspace to ${label}`);
      router.replace('/(app)/home');
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setRoleNotice(null);
        setRoleError(mapped.message);
      }
    },
  });

  const handleSelectRole = useCallback(
    (role: AccountRole) => {
      if (mutation.isPending || role === activeRole) return;
      setRoleError(null);
      setRoleNotice(null);
      mutation.mutate(role);
    },
    [activeRole, mutation]
  );

  return {
    user,
    activeRole,
    enabledRoles,
    isSwitching: mutation.isPending,
    switchingRole: mutation.variables,
    roleError,
    roleNotice,
    handleSelectRole,
  };
}
