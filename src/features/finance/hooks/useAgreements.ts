import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { mapApiError } from '@/lib/errors';
import { useAuthStore } from '@/store/auth-store';
import {
  fetchBookingAgreements,
  generateAgreementRequest,
  requestAgreementOtp,
  signAgreementRequest,
} from '../api/finance-api';

export function useAgreements() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();

  const [signingBookingId, setSigningBookingId] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const query = useQuery({
    queryKey: ['finance', 'bookings'],
    queryFn: ({ signal }) => fetchBookingAgreements(signal),
    enabled: Boolean(accessToken),
  });

  const generateMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return generateAgreementRequest(bookingId, controller.signal);
    },
    onSuccess: async () => {
      setError(null);
      setNotice('Rental agreement generated and ready for review.');
      await queryClient.invalidateQueries({ queryKey: ['finance', 'bookings'] });
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') setError(mapped.message);
    },
  });

  const otpMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return requestAgreementOtp(bookingId, controller.signal);
    },
    onSuccess: (_res, bookingId) => {
      setError(null);
      setSigningBookingId(bookingId);
      setNotice('A 6-digit signing OTP has been sent to your email.');
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') setError(mapped.message);
    },
  });

  const signMutation = useMutation({
    mutationFn: async (input: { bookingId: string; code: string }) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return signAgreementRequest(
        input.bookingId,
        {
          otp_code: input.code.trim(),
          signer_name: user?.full_name ?? 'MyRydeLink Member',
        },
        controller.signal
      );
    },
    onSuccess: async () => {
      setError(null);
      setSigningBookingId(null);
      setOtpCode('');
      setNotice('Agreement signed & sealed successfully.');
      await queryClient.invalidateQueries({ queryKey: ['finance', 'bookings'] });
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') setError(mapped.message);
    },
  });

  const submitSignature = useCallback(
    (bookingId: string) => {
      if (otpCode.trim().length < 4) {
        setError('Enter the signing OTP code sent to your email.');
        return;
      }
      setError(null);
      signMutation.mutate({ bookingId, code: otpCode });
    },
    [otpCode, signMutation]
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
    agreements: query.data ?? [],
    isLoading: query.isLoading,
    isRefreshing: isManualRefreshing,
    signingBookingId,
    setSigningBookingId,
    otpCode,
    setOtpCode,
    error,
    notice,
    isBusy: generateMutation.isPending || otpMutation.isPending || signMutation.isPending,
    refresh,
    handleGenerate: (id: string) => {
      setError(null);
      setNotice(null);
      generateMutation.mutate(id);
    },
    handleSendOtp: (id: string) => {
      setError(null);
      setNotice(null);
      otpMutation.mutate(id);
    },
    submitSignature,
  };
}
