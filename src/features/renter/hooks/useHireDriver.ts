import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { z } from 'zod';
import { cityToCoords } from '@/hooks/useUserLocation';
import { mapApiError } from '@/lib/errors';
import { createDriverBookingRequest, fetchDiscoverDrivers } from '../api/renter-api';
import type { PublicDriver } from '../schemas/renter-schemas';

export type WizardStep = 1 | 2 | 3 | 4;

export const DRIVER_SERVICE_TYPES: readonly {
  value: 'ONE_WAY' | 'RETURN_TRIP' | 'HOURLY' | 'HALF_DAY' | 'FULL_DAY' | 'LONG_DISTANCE';
  label: string;
  baseRateTzs: number;
}[] = [
  { value: 'ONE_WAY', label: 'One-Way Transfer', baseRateTzs: 35000 },
  { value: 'RETURN_TRIP', label: 'Return Trip', baseRateTzs: 55000 },
  { value: 'HOURLY', label: 'Hourly Chauffeur', baseRateTzs: 25000 },
  { value: 'HALF_DAY', label: 'Half Day (6h)', baseRateTzs: 45000 },
  { value: 'FULL_DAY', label: 'Full Day (12h)', baseRateTzs: 65000 },
  { value: 'LONG_DISTANCE', label: 'Upcountry / Safari', baseRateTzs: 95000 },
];

export interface HireDriverInitialParams {
  driverId?: string;
  driverName?: string;
  driverAvatar?: string;
  driverCity?: string;
  driverRating?: string;
  driverRateTzs?: string;
  pickupAddress?: string;
  pickupCity?: string;
  destAddress?: string;
  destCity?: string;
  distanceKm?: string;
  durationMin?: string;
}

export interface SelectedDriverSummary {
  id: string;
  name: string;
  avatarUrl: string | null;
  city: string;
  rating: string;
  dailyRateTzs: number;
  isVerified: boolean;
}

const Step1Schema = z.object({
  bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format'),
  pickupTime: z.string().min(4, 'Enter pickup time (e.g. 09:00)'),
  durationHours: z.coerce.number().int().min(1).max(72),
  pickupCity: z.string().trim().min(2, 'Enter pickup city'),
  pickupAddress: z.string().trim().min(3, 'Enter pickup address or landmark'),
  destCity: z.string().trim().min(2, 'Enter destination city'),
  destAddress: z.string().trim().min(3, 'Enter destination address'),
});

const Step2VehicleSchema = z.object({
  make: z.string().trim().min(2, 'Enter vehicle make (e.g. Toyota)'),
  model: z.string().trim().min(1, 'Enter vehicle model (e.g. Prado)'),
  year: z.coerce.number().int().min(1985, 'Invalid year').max(2028, 'Invalid year'),
  plateNumber: z.string().trim().min(3, 'Enter plate number (e.g. T 412 DQX)'),
  color: z.string().trim().min(2, 'Enter vehicle color'),
});

function tomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function useHireDriver(params?: HireDriverInitialParams) {
  const queryClient = useQueryClient();

  const [step, setStep] = useState<WizardStep>(1);

  // Step 1: Trip & Schedule
  const [bookingType, setBookingType] = useState<
    'ONE_WAY' | 'RETURN_TRIP' | 'HOURLY' | 'HALF_DAY' | 'FULL_DAY' | 'LONG_DISTANCE'
  >('FULL_DAY');
  const [bookingDate, setBookingDate] = useState(tomorrowIso);
  const [pickupTime, setPickupTime] = useState('09:00');
  const [durationHours, setDurationHours] = useState('8');
  const [pickupCity, setPickupCity] = useState(params?.pickupCity || 'Dar es Salaam');
  const [pickupAddress, setPickupAddress] = useState(params?.pickupAddress ?? '');
  const [destCity, setDestCity] = useState(params?.destCity || 'Dar es Salaam');
  const [destAddress, setDestAddress] = useState(params?.destAddress ?? '');
  const [instructions, setInstructions] = useState('');

  // Step 2: Customer Vehicle
  const [hasOwnVehicle, setHasOwnVehicle] = useState(true);
  const [vehicleMake, setVehicleMake] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleYear, setVehicleYear] = useState('2020');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [vehicleColor, setVehicleColor] = useState('Silver');
  const [vehicleTransmission, setVehicleTransmission] = useState<'Automatic' | 'Manual'>(
    'Automatic'
  );
  const [vehicleFuel, setVehicleFuel] = useState('Petrol');

  // Step 3: Driver selection
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(params?.driverId ?? null);

  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const driversQuery = useQuery({
    queryKey: ['renter', 'drivers'],
    queryFn: ({ signal }) => fetchDiscoverDrivers(signal),
    staleTime: 60_000,
  });

  const availableDrivers: PublicDriver[] = driversQuery.data ?? [];

  const selectedDriver = useMemo(() => {
    if (!selectedDriverId) return null;
    return (
      availableDrivers.find(
        (d) => d.id === selectedDriverId || d.user_id === selectedDriverId
      ) ?? null
    );
  }, [availableDrivers, selectedDriverId]);

  const selectedDriverSummary = useMemo<SelectedDriverSummary | null>(() => {
    if (selectedDriver) {
      return {
        id: selectedDriver.id,
        name: selectedDriver.display_name,
        avatarUrl: selectedDriver.avatar_url ?? null,
        city: selectedDriver.city,
        rating: selectedDriver.rating_avg.toFixed(1),
        dailyRateTzs: selectedDriver.daily_rate_tzs,
        isVerified: selectedDriver.is_verified,
      };
    }
    if (selectedDriverId && params?.driverName && selectedDriverId === params.driverId) {
      return {
        id: selectedDriverId,
        name: params.driverName,
        avatarUrl: params.driverAvatar || null,
        city: params.driverCity || 'Tanzania',
        rating: params.driverRating || '5.0',
        dailyRateTzs: Number(params.driverRateTzs || 65000),
        isVerified: true,
      };
    }
    return null;
  }, [selectedDriver, selectedDriverId, params]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const estimatedFareTzs = useMemo(() => {
    const svc = DRIVER_SERVICE_TYPES.find((s) => s.value === bookingType);
    const base = selectedDriver?.daily_rate_tzs ?? svc?.baseRateTzs ?? 60000;
    const km = Number(params?.distanceKm || 0);
    return km > 5 ? base + Math.round((km - 5) * 1200) : base;
  }, [bookingType, selectedDriver, params?.distanceKm]);

  const goNext = useCallback(() => {
    setError(null);
    if (step === 1) {
      const parsed = Step1Schema.safeParse({
        bookingDate,
        pickupTime,
        durationHours,
        pickupCity,
        pickupAddress,
        destCity,
        destAddress,
      });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? 'Please fill in all trip details.');
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (hasOwnVehicle) {
        const parsed = Step2VehicleSchema.safeParse({
          make: vehicleMake,
          model: vehicleModel,
          year: vehicleYear,
          plateNumber: vehiclePlate,
          color: vehicleColor,
        });
        if (!parsed.success) {
          setError(parsed.error.issues[0]?.message ?? 'Please enter your vehicle details.');
          return;
        }
      }
      setStep(3);
      return;
    }

    if (step === 3) {
      setStep(4);
    }
  }, [
    step,
    bookingDate,
    pickupTime,
    durationHours,
    pickupCity,
    pickupAddress,
    destCity,
    destAddress,
    hasOwnVehicle,
    vehicleMake,
    vehicleModel,
    vehicleYear,
    vehiclePlate,
    vehicleColor,
  ]);

  const goBackStep = useCallback(() => {
    setError(null);
    if (step > 1) {
      setStep((s) => (s - 1) as WizardStep);
    } else {
      router.back();
    }
  }, [step]);

  const mutation = useMutation({
    mutationFn: async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const pickupCoords = cityToCoords(pickupCity);
      const destCoords = cityToCoords(destCity, 2);

      return createDriverBookingRequest(
        {
          booking_type: bookingType,
          discovery_mode: selectedDriver ? 'MANUAL' : 'AUTO_MATCH',
          preferred_driver_id: selectedDriver?.user_id || selectedDriver?.id || undefined,
          inline_vehicle: hasOwnVehicle
            ? {
                make: vehicleMake.trim(),
                model: vehicleModel.trim(),
                year: Number(vehicleYear) || 2020,
                plate_number: vehiclePlate.trim().toUpperCase(),
                color: vehicleColor.trim() || 'Silver',
                category: 'SUV',
                transmission: vehicleTransmission,
                fuel_type: vehicleFuel,
                save_to_account: true,
              }
            : undefined,
          booking_date: bookingDate,
          pickup_time: pickupTime,
          duration_hours: Number(durationHours) || 8,
          pickup_lat: pickupCoords.latitude,
          pickup_lng: pickupCoords.longitude,
          pickup_address: pickupAddress.trim(),
          pickup_city: pickupCity.trim(),
          dest_lat: destCoords.latitude,
          dest_lng: destCoords.longitude,
          dest_address: destAddress.trim(),
          dest_city: destCity.trim(),
          pickup_instructions: instructions.trim() || undefined,
        },
        controller.signal
      );
    },
    onSuccess: async () => {
      setError(null);
      await queryClient.invalidateQueries({ queryKey: ['driver', 'bookings'] });
      router.replace('/(app)/bookings');
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setError(mapped.message);
      }
    },
  });

  const handleSubmit = useCallback(() => {
    if (mutation.isPending) return;
    setError(null);
    mutation.mutate();
  }, [mutation]);

  return {
    step,
    setStep,
    goNext,
    goBackStep,
    bookingType,
    setBookingType,
    bookingDate,
    setBookingDate,
    pickupTime,
    setPickupTime,
    durationHours,
    setDurationHours,
    pickupCity,
    setPickupCity,
    pickupAddress,
    setPickupAddress,
    destCity,
    setDestCity,
    destAddress,
    setDestAddress,
    instructions,
    setInstructions,
    hasOwnVehicle,
    setHasOwnVehicle,
    vehicleMake,
    setVehicleMake,
    vehicleModel,
    setVehicleModel,
    vehicleYear,
    setVehicleYear,
    vehiclePlate,
    setVehiclePlate,
    vehicleColor,
    setVehicleColor,
    vehicleTransmission,
    setVehicleTransmission,
    vehicleFuel,
    setVehicleFuel,
    availableDrivers,
    selectedDriverId,
    setSelectedDriverId,
    selectedDriver,
    selectedDriverSummary,
    distanceKm: params?.distanceKm || '',
    durationMin: params?.durationMin || '',
    estimatedFareTzs,
    error,
    isSubmitting: mutation.isPending,
    handleSubmit,
  };
}
