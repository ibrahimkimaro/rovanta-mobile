import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth-store';
import { fetchBookingAgreements, fetchFinanceOverview } from '../api/finance-api';

export function usePayments() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const enabled = Boolean(accessToken);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const overviewQuery = useQuery({
    queryKey: ['finance', 'overview'],
    queryFn: ({ signal }) => fetchFinanceOverview(signal),
    enabled,
  });

  const bookingsQuery = useQuery({
    queryKey: ['finance', 'bookings'],
    queryFn: ({ signal }) => fetchBookingAgreements(signal),
    enabled,
  });

  const ledger = useMemo(
    () => overviewQuery.data?.ledger ?? overviewQuery.data?.recent_ledger ?? [],
    [overviewQuery.data]
  );

  const bookings = bookingsQuery.data ?? [];

  const totalBookingVolumeTzs = useMemo(
    () => bookings.reduce((sum, b) => sum + b.total_amount_tzs, 0),
    [bookings]
  );

  const payableTzs = overviewQuery.data?.payable_balance_tzs ?? overviewQuery.data?.total_earned_tzs ?? 0;
  const owedTzs = overviewQuery.data?.amount_owed_tzs ?? overviewQuery.data?.pending_settlements_tzs ?? 0;

  const refresh = useCallback(async () => {
    setIsManualRefreshing(true);
    try {
      await Promise.all([overviewQuery.refetch(), bookingsQuery.refetch()]);
    } finally {
      setIsManualRefreshing(false);
    }
  }, [overviewQuery, bookingsQuery]);

  return {
    ledger,
    bookings,
    payableTzs,
    owedTzs,
    totalBookingVolumeTzs,
    isLoading: overviewQuery.isLoading && bookingsQuery.isLoading,
    isRefreshing: isManualRefreshing,
    refresh,
  };
}
