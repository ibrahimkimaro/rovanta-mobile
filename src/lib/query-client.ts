import NetInfo from '@react-native-community/netinfo';
import { onlineManager, QueryClient } from '@tanstack/react-query';
import { AppError } from '@/lib/errors';

let netInfoWired = false;

export function wireNetworkManager(): void {
  if (netInfoWired) return;
  netInfoWired = true;
  onlineManager.setEventListener((setOnline) => {
    return NetInfo.addEventListener((state) => {
      const online = Boolean(state.isConnected && state.isInternetReachable !== false);
      setOnline(online);
    });
  });
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      retry: (failureCount, error) => {
        if (error instanceof AppError) {
          if (
            error.code === 'UNAUTHORIZED' ||
            error.code === 'FORBIDDEN' ||
            error.code === 'VALIDATION' ||
            error.code === 'CANCELLED'
          ) {
            return false;
          }
        }
        return failureCount < 2;
      },
    },
    mutations: {
      retry: false,
    },
  },
});
