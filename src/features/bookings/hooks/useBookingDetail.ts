import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  confirmBookingPayment,
  fetchBookingDetail,
  fetchBookingPaymentDetail,
  rejectBookingPayment,
  requestSigningOtp,
  signBookingAgreement,
  submitBookingPayment,
  submitBookingReview,
  updateBookingLifecycleStatus,
  uploadPaymentEvidenceFile,
  type BookingLifecycleStatus,
  type SubmitPaymentPayload,
} from '../api/booking-detail-api';

export function useBookingDetail(bookingId: string) {
  const queryClient = useQueryClient();
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const bookingQuery = useQuery({
    queryKey: ['booking-detail', bookingId],
    queryFn: ({ signal }) => fetchBookingDetail(bookingId, signal),
    enabled: Boolean(bookingId),
    refetchInterval: 4_000,
    refetchIntervalInBackground: false,
    staleTime: 0,
  });

  const paymentQuery = useQuery({
    queryKey: ['booking-payment', bookingId],
    queryFn: ({ signal }) => fetchBookingPaymentDetail(bookingId, signal),
    enabled: Boolean(bookingId),
    refetchInterval: 4_000,
    refetchIntervalInBackground: false,
    staleTime: 0,
  });

  const invalidateAll = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['booking-detail', bookingId] }),
      queryClient.invalidateQueries({ queryKey: ['booking-payment', bookingId] }),
      queryClient.invalidateQueries({ queryKey: ['owner', 'bookings'] }),
    ]);
  }, [bookingId, queryClient]);

  const manualRefresh = useCallback(async () => {
    setIsManualRefreshing(true);
    try {
      await invalidateAll();
    } finally {
      setIsManualRefreshing(false);
    }
  }, [invalidateAll]);

  const statusMutation = useMutation({
    mutationFn: ({ status, pin }: { status: BookingLifecycleStatus; pin?: string }) =>
      updateBookingLifecycleStatus(bookingId, status, pin),
    onSuccess: async (updated) => {
      await invalidateAll();
      Alert.alert('Updated', `Booking ${updated.booking_ref} is now ${updated.status.replace(/_/g, ' ')}.`);
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Could not update booking status.';
      Alert.alert('Action Failed', msg);
    },
  });

  const otpMutation = useMutation({
    mutationFn: () => requestSigningOtp(bookingId),
    onSuccess: (res) => {
      const hint = res.demo_otp
        ? `Your 6-digit signing code is: ${res.demo_otp}`
        : `A 6-digit verification code was sent to ${res.sent_to ?? 'your email'}.`;
      Alert.alert('Signing Code Sent', hint);
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Could not send signing OTP.';
      Alert.alert('OTP Error', msg);
    },
  });

  const signMutation = useMutation({
    mutationFn: ({ legalName, otpCode }: { legalName: string; otpCode: string }) =>
      signBookingAgreement(bookingId, legalName, otpCode),
    onSuccess: async (updated) => {
      await invalidateAll();
      Alert.alert(
        'Agreement Signed',
        updated.agreement_hash
          ? 'Both parties have signed! Your SHA-256 rental agreement is now saved and locked.'
          : 'Your signature is saved. Waiting for the other party to sign.'
      );
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Could not sign agreement.';
      Alert.alert('Signing Failed', msg);
    },
  });

  const uploadEvidenceMutation = useMutation({
    mutationFn: ({ uri, mimeType, fileName }: { uri: string; mimeType: string; fileName: string }) =>
      uploadPaymentEvidenceFile(uri, mimeType, fileName),
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Could not upload payment screenshot.';
      Alert.alert('Upload Failed', msg);
    },
  });

  const submitPaymentMutation = useMutation({
    mutationFn: (payload: SubmitPaymentPayload) => submitBookingPayment(bookingId, payload),
    onSuccess: async () => {
      await invalidateAll();
      Alert.alert(
        'Payment Submitted',
        'Your payment proof has been sent to the vehicle owner for verification.'
      );
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Could not submit payment.';
      Alert.alert('Submission Failed', msg);
    },
  });

  const confirmPaymentMutation = useMutation({
    mutationFn: ({ submissionId, amountTzs }: { submissionId?: string; amountTzs?: number }) =>
      confirmBookingPayment(bookingId, submissionId, amountTzs),
    onSuccess: async () => {
      await invalidateAll();
      Alert.alert(
        'Payment Confirmed',
        'Official digital receipt issued! The booking is now ready for handover.'
      );
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Could not confirm payment.';
      Alert.alert('Confirmation Failed', msg);
    },
  });

  const rejectPaymentMutation = useMutation({
    mutationFn: ({ submissionId, reason }: { submissionId: string; reason: string }) =>
      rejectBookingPayment(bookingId, submissionId, reason),
    onSuccess: async () => {
      await invalidateAll();
      Alert.alert('Submission Rejected', 'The renter has been notified to resubmit valid proof.');
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Could not reject submission.';
      Alert.alert('Action Failed', msg);
    },
  });

  const reviewMutation = useMutation({
    mutationFn: ({ rating, reviewText }: { rating: number; reviewText: string }) =>
      submitBookingReview(bookingId, rating, reviewText),
    onSuccess: async () => {
      await invalidateAll();
      Alert.alert('Thank You!', 'Your verified trip review has been saved.');
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Could not submit review.';
      Alert.alert('Review Failed', msg);
    },
  });

  return {
    booking: bookingQuery.data ?? null,
    payment: paymentQuery.data ?? null,
    isLoading: bookingQuery.isLoading,
    isRefreshing: isManualRefreshing,
    error: bookingQuery.error,
    refresh: manualRefresh,
    statusMutation,
    otpMutation,
    signMutation,
    uploadEvidenceMutation,
    submitPaymentMutation,
    confirmPaymentMutation,
    rejectPaymentMutation,
    reviewMutation,
  };
}
