import { useCallback, useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { disconnectChatSocket } from '@/features/chat/lib/phoenix-socket';
import { useAuthStore } from '@/store/auth-store';
import { logoutRequest } from '../api/auth-api';

export function useLogout() {
  const clearSession = useAuthStore((s) => s.clearSession);
  const queryClient = useQueryClient();
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const mutation = useMutation({
    mutationFn: async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        await logoutRequest(controller.signal);
      } catch (err: unknown) {
        console.warn('[auth] Backend logout call failed; clearing local session anyway:', err);
      }
      disconnectChatSocket();
      await clearSession();
      queryClient.clear();
    },
    onSettled: () => {
      router.replace('/(auth)/login');
    },
  });

  const handleLogout = useCallback(() => {
    if (!mutation.isPending) {
      mutation.mutate();
    }
  }, [mutation]);

  return {
    handleLogout,
    isPending: mutation.isPending,
  };
}
