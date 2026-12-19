import { apiGet, apiPost } from '@/lib/api-client';
import {
  GenericStatusResponseSchema,
  type GenericStatusResponse,
} from '@/features/auth/schemas/auth-schemas';
import {
  OwnerBookingSchema,
  OwnerVehicleListSchema,
  type OwnerBooking,
  type OwnerVehicle,
} from '@/features/owner/schemas/owner-schemas';
import {
  DiscoverDriversResponseSchema,
  LocationSearchResponseSchema,
  RouteCalculateResponseSchema,
  type LocationSuggestion,
  type PublicDriver,
  type RouteCalculateResponse,
} from '../schemas/renter-schemas';

export interface InlineVehicleInput {
  make: string;
  model: string;
  year: number;
  plate_number: string;
  color: string;
  category: string;
  transmission: 'Automatic' | 'Manual';
  fuel_type: string;
  save_to_account: boolean;
}

export interface CreateDriverBookingPayload {
  booking_type:
    | 'ONE_WAY'
    | 'RETURN_TRIP'
    | 'HOURLY'
    | 'HALF_DAY'
    | 'FULL_DAY'
    | 'LONG_DISTANCE';
  discovery_mode: 'MANUAL' | 'AUTO_MATCH';
  preferred_driver_id?: string;
  inline_vehicle?: InlineVehicleInput;
  booking_date: string;
  pickup_time: string;
  duration_hours: number;
  pickup_lat: number;
  pickup_lng: number;
  pickup_address: string;
  pickup_city: string;
  dest_lat: number;
  dest_lng: number;
  dest_address: string;
  dest_city: string;
  pickup_instructions?: string;
}

export interface CreateBookingPayload {
  vehicle_id: string;
  start_date: string;
  end_date: string;
  pickup_city: string;
  dropoff_city: string;
  rental_mode: 'self_drive' | 'chauffeur';
  payment_method: 'MOBILE_MONEY';
  mobile_money_provider: string;
  notes?: string;
}

export function fetchMarketplaceVehicles(signal?: AbortSignal): Promise<OwnerVehicle[]> {
  return apiGet('/api/vehicles', {
    schema: OwnerVehicleListSchema,
    signal,
  });
}

export function fetchDiscoverDrivers(
  signal?: AbortSignal,
  pickup?: { lat: number; lng: number }
): Promise<PublicDriver[]> {
  const qs = pickup
    ? `?pickup_lat=${encodeURIComponent(String(pickup.lat))}&pickup_lng=${encodeURIComponent(String(pickup.lng))}`
    : '';
  return apiGet(`/api/drivers/discover${qs}`, {
    schema: DiscoverDriversResponseSchema,
    signal,
  });
}

export async function searchLocationsRequest(
  query: string,
  signal?: AbortSignal
): Promise<LocationSuggestion[]> {
  const res = await apiGet(`/api/v1/locations/search?q=${encodeURIComponent(query)}&limit=5`, {
    schema: LocationSearchResponseSchema,
    signal,
  });
  return res.results;
}

export function calculateRouteRequest(
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number },
  signal?: AbortSignal
): Promise<RouteCalculateResponse> {
  return apiPost(
    '/api/v1/routes/calculate',
    { origin, destination },
    {
      schema: RouteCalculateResponseSchema,
      signal,
    }
  );
}

export function createBookingRequest(
  payload: CreateBookingPayload,
  signal?: AbortSignal
): Promise<OwnerBooking> {
  return apiPost('/api/bookings', payload, {
    schema: OwnerBookingSchema,
    signal,
  });
}

export function createDriverBookingRequest(
  payload: CreateDriverBookingPayload,
  signal?: AbortSignal
): Promise<GenericStatusResponse> {
  return apiPost('/api/driver-bookings', payload, {
    schema: GenericStatusResponseSchema,
    signal,
  });
}
