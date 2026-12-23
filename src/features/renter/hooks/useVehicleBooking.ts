import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { z } from 'zod';
import type { OwnerVehicle } from '@/features/owner/schemas/owner-schemas';
import { mapApiError } from '@/lib/errors';
import { createBookingRequest } from '../api/renter-api';

export const DURATION_PRESETS = [1, 2, 3, 5, 7] as const;
export const MOBILE_MONEY_PROVIDERS = [
  'M-Pesa',
  'Mixx by Yas',
  'Airtel Money',
  'HaloPesa',
] as const;

const BookingFormSchema = z.object({
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format for pickup date'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format for return date'),
  pickupCity: z.string().trim().min(2, 'Enter pickup city'),
  dropoffCity: z.string().trim().min(2, 'Enter dropoff city'),
  rentalMode: z.enum(['self_drive', 'chauffeur']),
  provider: z.string().min(2),
});

function toIsoDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function diffDays(startIso: string, endIso: string): number {
  const s = new Date(`${startIso}T00:00:00`).getTime();
  const e = new Date(`${endIso}T00:00:00`).getTime();
  if (Number.isNaN(s) || Number.isNaN(e) || e <= s) return 1;
  return Math.max(1, Math.round((e - s) / 86_400_000));
}

export function useVehicleBooking(vehicleId?: string) {
  const queryClient = useQueryClient();

  const vehicle = useMemo(() => {
    if (!vehicleId) return null;
    const cached = queryClient.getQueryData<OwnerVehicle[]>(['renter', 'vehicles']);
    return cached?.find((v) => v.id === vehicleId) ?? null;
  }, [queryClient, vehicleId]);

  const [daysPreset, setDaysPreset] = useState<number>(2);
  const [startDate, setStartDate] = useState<string>(() => toIsoDate(1));
  const [endDate, setEndDate] = useState<string>(() => toIsoDate(3));
  const [pickupCity, setPickupCity] = useState<string>(vehicle?.city ?? 'Dar es Salaam');
  const [dropoffCity, setDropoffCity] = useState<string>(vehicle?.city ?? 'Dar es Salaam');
  const [rentalMode, setRentalMode] = useState<'self_drive' | 'chauffeur'>(
    vehicle?.rental_mode === 'chauffeur' ? 'chauffeur' : 'self_drive'
  );
  const [provider, setProvider] = useState<string>('M-Pesa');
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const selectDuration = useCallback((days: number) => {
    setDaysPreset(days);
    const start = toIsoDate(1);
    const end = toIsoDate(1 + days);
    setStartDate(start);
    setEndDate(end);
  }, []);

  const rentalDays = useMemo(() => diffDays(startDate, endDate), [startDate, endDate]);
  const baseAmountTzs = (vehicle?.daily_rate_tzs ?? 0) * rentalDays;
  const depositTzs = vehicle?.deposit_tzs ?? 0;
  const totalAmountTzs = baseAmountTzs + depositTzs;

  const mutation = useMutation({
    mutationFn: async () => {
      if (!vehicle) throw new Error('Vehicle not found.');
      const parsed = BookingFormSchema.safeParse({
        startDate,
        endDate,
        pickupCity,
        dropoffCity,
        rentalMode,
        provider,
      });
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? 'Check your booking details.');
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      return createBookingRequest(
        {
          vehicle_id: vehicle.id,
          start_date: parsed.data.startDate,
          end_date: parsed.data.endDate,
          pickup_city: parsed.data.pickupCity,
          dropoff_city: parsed.data.dropoffCity,
          rental_mode: parsed.data.rentalMode,
          payment_method: 'MOBILE_MONEY',
          mobile_money_provider: parsed.data.provider,
          notes: notes.trim() || undefined,
        },
        controller.signal
      );
    },
    onSuccess: async (created) => {
      setError(null);
      await queryClient.invalidateQueries({ queryKey: ['owner', 'bookings'] });
      router.replace({ pathname: '/bookings/[id]', params: { id: created.id } });
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setError(mapped.message);
      }
    },
  });

  const handleBook = useCallback(() => {
    if (mutation.isPending) return;
    setError(null);
    mutation.mutate();
  }, [mutation]);

  return {
    vehicle,
    daysPreset,
    selectDuration,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    pickupCity,
    setPickupCity,
    dropoffCity,
    setDropoffCity,
    rentalMode,
    setRentalMode,
    provider,
    setProvider,
    notes,
    setNotes,
    rentalDays,
    baseAmountTzs,
    depositTzs,
    totalAmountTzs,
    error,
    isBooking: mutation.isPending,
    handleBook,
  };
}
