import { apiGet, apiPatch, apiPost } from '@/lib/api-client';
import {
  GenericStatusResponseSchema,
  type GenericStatusResponse,
} from '@/features/auth/schemas/auth-schemas';
import {
  DriverBookingListSchema,
  DriverDashboardSchema,
  DriverProfileStatsSchema,
  type DriverBooking,
  type DriverDashboard,
  type DriverProfileStats,
} from '../schemas/driver-schemas';

export function fetchDriverDashboard(signal?: AbortSignal): Promise<DriverDashboard> {
  return apiGet('/api/drivers/me/dashboard', {
    schema: DriverDashboardSchema,
    signal,
  });
}

export function fetchDriverBookings(signal?: AbortSignal): Promise<DriverBooking[]> {
  return apiGet('/api/driver-bookings', {
    schema: DriverBookingListSchema,
    signal,
  });
}

export function setDriverAvailabilityRequest(
  payload: {
    is_available: boolean;
    location_consent?: boolean;
    current_lat?: number;
    current_lng?: number;
  },
  signal?: AbortSignal
): Promise<DriverProfileStats> {
  return apiPatch('/api/drivers/me/availability', payload, {
    schema: DriverProfileStatsSchema,
    signal,
  });
}

export function acceptDriverBookingRequest(
  bookingId: string,
  signal?: AbortSignal
): Promise<GenericStatusResponse> {
  return apiPost(
    `/api/driver-bookings/${encodeURIComponent(bookingId)}/accept`,
    {},
    {
      schema: GenericStatusResponseSchema,
      signal,
    }
  );
}

export function declineDriverBookingRequest(
  bookingId: string,
  signal?: AbortSignal
): Promise<GenericStatusResponse> {
  return apiPost(
    `/api/driver-bookings/${encodeURIComponent(bookingId)}/decline`,
    { reason: 'Driver unavailable' },
    {
      schema: GenericStatusResponseSchema,
      signal,
    }
  );
}
