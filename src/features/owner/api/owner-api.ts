import { apiDelete, apiGet, apiPatch, apiPost, apiUploadFile } from '@/lib/api-client';
import {
  GenericStatusResponseSchema,
  type GenericStatusResponse,
} from '@/features/auth/schemas/auth-schemas';
import {
  NotificationsSummarySchema,
  OwnerBookingListSchema,
  OwnerBookingSchema,
  OwnerVehicleListSchema,
  OwnerVehicleSchema,
  VehicleAvailabilitySchema,
  VehicleCategoriesResponseSchema,
  VehiclePhotoUploadSchema,
  type NotificationsSummary,
  type OwnerBooking,
  type OwnerVehicle,
  type VehicleAvailability,
  type VehicleCategoriesResponse,
  type VehiclePhotoUpload,
} from '../schemas/owner-schemas';

export interface VehicleWritePayload {
  title: string;
  make: string;
  model: string;
  year: number;
  plate_number: string;
  category: string;
  transmission: string;
  fuel_type: string;
  seats: number;
  city: string;
  rental_mode: 'self_drive' | 'chauffeur' | 'both';
  daily_rate_tzs: number;
  deposit_tzs: number;
  image_url: string;
  gallery_urls: string[];
  description_en: string;
  description_sw: string;
}

export function fetchOwnerFleet(signal?: AbortSignal): Promise<OwnerVehicle[]> {
  return apiGet('/api/vehicles?mine=true', {
    schema: OwnerVehicleListSchema,
    signal,
  });
}

export function createVehicleRequest(
  payload: VehicleWritePayload,
  signal?: AbortSignal
): Promise<OwnerVehicle> {
  return apiPost('/api/vehicles', payload, {
    schema: OwnerVehicleSchema,
    signal,
  });
}

export function updateVehicleRequest(
  vehicleId: string,
  payload: Partial<VehicleWritePayload>,
  signal?: AbortSignal
): Promise<OwnerVehicle> {
  return apiPatch(`/api/vehicles/${encodeURIComponent(vehicleId)}`, payload, {
    schema: OwnerVehicleSchema,
    signal,
  });
}

export function toggleVehicleAvailabilityRequest(
  vehicleId: string,
  isAvailable: boolean,
  signal?: AbortSignal
): Promise<VehicleAvailability> {
  return apiPatch(
    `/api/vehicles/${encodeURIComponent(vehicleId)}/availability?is_available=${isAvailable ? 'true' : 'false'}`,
    {},
    {
      schema: VehicleAvailabilitySchema,
      signal,
    }
  );
}

export function deleteVehicleRequest(
  vehicleId: string,
  signal?: AbortSignal
): Promise<GenericStatusResponse> {
  return apiDelete(
    `/api/vehicles/${encodeURIComponent(vehicleId)}`,
    {},
    {
      schema: GenericStatusResponseSchema,
      signal,
    }
  );
}

export function uploadVehiclePhotoRequest(
  uri: string,
  mimeType: string,
  fileName: string,
  signal?: AbortSignal
): Promise<VehiclePhotoUpload> {
  const formData = new FormData();
  const filePart: { uri: string; name: string; type: string } = {
    uri,
    name: fileName,
    type: mimeType,
  };
  formData.append('file', filePart as unknown as Blob);
  return apiUploadFile('/api/uploads/vehicle-photo', formData, {
    schema: VehiclePhotoUploadSchema,
    signal,
  });
}

export function fetchOwnerBookings(signal?: AbortSignal): Promise<OwnerBooking[]> {
  return apiGet('/api/bookings', {
    schema: OwnerBookingListSchema,
    signal,
  });
}

export function updateBookingStatusRequest(
  bookingId: string,
  status: 'CONFIRMED' | 'REJECTED' | 'CANCELLED',
  signal?: AbortSignal
): Promise<OwnerBooking> {
  return apiPatch(
    `/api/bookings/${encodeURIComponent(bookingId)}/status`,
    { status },
    {
      schema: OwnerBookingSchema,
      signal,
    }
  );
}

export function fetchNotificationsSummary(signal?: AbortSignal): Promise<NotificationsSummary> {
  return apiGet('/api/notifications', {
    schema: NotificationsSummarySchema,
    signal,
  });
}

export function fetchVehicleCategories(signal?: AbortSignal): Promise<VehicleCategoriesResponse> {
  return apiGet('/api/vehicles/categories', {
    schema: VehicleCategoriesResponseSchema,
    signal,
  });
}
