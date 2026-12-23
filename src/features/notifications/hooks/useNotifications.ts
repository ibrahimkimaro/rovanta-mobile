import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useAuthStore } from '@/store/auth-store';
import {
  clearAllNotificationsRequest,
  fetchNotificationsList,
  markAllNotificationsReadRequest,
  markNotificationReadRequest,
} from '../api/notification-api';
import type { NotificationItem } from '../schemas/notification-schemas';

function resolveNotificationRoute(
  item: NotificationItem,
  accountType?: string
):
  | '/(app)/messages'
  | '/(app)/bookings'
  | '/(app)/fleet'
  | '/finance/payments'
  | '/finance/agreements'
  | '/settings/kyc' {
  const hay = `${item.kind} ${item.title} ${item.link_url ?? ''}`.toLowerCase();

  if (hay.includes('chat') || hay.includes('message') || hay.includes('call')) {
    return '/(app)/messages';
  }
  if (hay.includes('agreement') || hay.includes('contract') || hay.includes('sign')) {
    return '/finance/agreements';
  }
  if (hay.includes('payment') || hay.includes('payout') || hay.includes('invoice') || hay.includes('settlement')) {
    return '/finance/payments';
  }
  if (hay.includes('kyc') || hay.includes('verif') || hay.includes('nida') || hay.includes('licence')) {
    return '/settings/kyc';
  }
  if (hay.includes('driver')) {
    return accountType === 'driver' ? '/(app)/fleet' : '/(app)/bookings';
  }
  return '/(app)/bookings';
}

export function useNotifications() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const query = useQuery({
    queryKey: ['notifications', 'list'],
    queryFn: ({ signal }) => fetchNotificationsList(signal),
    enabled: Boolean(accessToken),
  });

  const invalidate = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['notifications', 'list'] }),
      queryClient.invalidateQueries({ queryKey: ['notifications', 'summary'] }),
    ]);
  }, [queryClient]);

  const readOneMutation = useMutation({
    mutationFn: async (notifId: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return markNotificationReadRequest(notifId, controller.signal);
    },
    onSettled: () => void invalidate(),
  });

  const readAllMutation = useMutation({
    mutationFn: async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return markAllNotificationsReadRequest(controller.signal);
    },
    onSettled: () => void invalidate(),
  });

  const clearAllMutation = useMutation({
    mutationFn: async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return clearAllNotificationsRequest(controller.signal);
    },
    onSettled: () => void invalidate(),
  });

  const handlePressNotification = useCallback(
    (item: NotificationItem) => {
      if (!item.is_read) {
        readOneMutation.mutate(item.id);
      }
      const target = resolveNotificationRoute(item, user?.account_type);
      router.push(target);
    },
    [readOneMutation, user?.account_type]
  );

  const refresh = useCallback(async () => {
    setIsManualRefreshing(true);
    try {
      await query.refetch();
    } finally {
      setIsManualRefreshing(false);
    }
  }, [query]);

  return {
    notifications: query.data?.notifications ?? [],
    unreadCount: query.data?.unread_count ?? 0,
    isLoading: query.isLoading,
    isRefreshing: isManualRefreshing,
    isBusy: readAllMutation.isPending || clearAllMutation.isPending,
    refresh,
    handlePressNotification,
    handleMarkAllRead: () => readAllMutation.mutate(),
    handleClearAll: () => clearAllMutation.mutate(),
  };
}
