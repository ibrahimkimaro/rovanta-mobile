import { z } from 'zod';

export const OwnerVehicleSchema = z.object({
  id: z.string(),
  title: z.string().optional(),
  make: z.string().optional(),
  model: z.string().optional(),
  year: z.number().optional(),
  plate_number: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  transmission: z.string().nullable().optional(),
  fuel_type: z.string().nullable().optional(),
  seats: z.number().optional(),
  city: z.string().nullable().optional(),
  travel_scope: z.string().default('ALL_TANZANIA'),
  allowed_regions: z.array(z.string()).default([]),
  excluded_regions: z.array(z.string()).default([]),
  rental_mode: z.string().optional(),
  pricing_modes: z.array(z.string()).default(['daily']),
  daily_rate_tzs: z.number().default(0),
  hourly_rate_tzs: z.number().nullable().optional(),
  min_hours: z.number().default(2),
  per_km_rate_tzs: z.number().nullable().optional(),
  base_trip_fee_tzs: z.number().default(0),
  use_cases: z.array(z.string()).default([]),
  deposit_tzs: z.number().optional(),
  description_en: z.string().nullable().optional(),
  description_sw: z.string().nullable().optional(),
  is_available: z.boolean().default(true),
  is_verified: z.boolean().default(false),
  image_url: z.string().nullable().optional(),
  gallery_urls: z.array(z.string()).default([]),
});
export type OwnerVehicle = z.infer<typeof OwnerVehicleSchema>;

export const OwnerVehicleListSchema = z.array(OwnerVehicleSchema);

export const VehiclePhotoUploadSchema = z.object({
  filename: z.string(),
  url: z.string().min(1),
  path: z.string().optional(),
});
export type VehiclePhotoUpload = z.infer<typeof VehiclePhotoUploadSchema>;

export const VehicleAvailabilitySchema = z.object({
  id: z.string(),
  is_available: z.boolean(),
  auto_locked_reason: z.string().nullable().optional(),
});
export type VehicleAvailability = z.infer<typeof VehicleAvailabilitySchema>;

export const VehicleFormSchema = z.object({
  title: z.string().trim().min(3, 'Enter a vehicle title (min 3 chars)').max(160),
  make: z.string().trim().min(2, 'Enter vehicle make (e.g. Toyota)'),
  model: z.string().trim().min(1, 'Enter vehicle model (e.g. Land Cruiser)'),
  year: z.coerce.number().int().min(1960, 'Invalid year').max(2028, 'Invalid year'),
  plateNumber: z.string().trim().min(3, 'Enter plate number (e.g. T 412 DQX)'),
  category: z.string().trim().min(2),
  transmission: z.enum(['Automatic', 'Manual']),
  fuelType: z.enum(['Petrol', 'Diesel', 'Hybrid', 'Electric']),
  seats: z.coerce.number().int().min(1, 'Min 1 seat').max(200),
  city: z.string().trim().min(2, 'Enter city'),
  rentalMode: z.enum(['self_drive', 'chauffeur', 'both']),
  dailyRateTzs: z.coerce.number().int().min(1000, 'Enter daily rate in TZS'),
  depositTzs: z.coerce.number().int().min(0, 'Deposit cannot be negative'),
  descriptionEn: z.string().trim().min(8, 'Add a short description (min 8 chars)'),
  imageUrl: z.string().trim().min(1, 'Upload a vehicle photo'),
});
export type VehicleFormValues = z.infer<typeof VehicleFormSchema>;

export const OwnerBookingSchema = z.object({
  id: z.string(),
  booking_ref: z.string().nullable().optional(),
  renter_id: z.string().nullable().optional(),
  owner_id: z.string().nullable().optional(),
  role: z.string().nullable().optional(),
  status: z.string().default('REQUESTED'),
  vehicle_title: z.string().nullable().optional(),
  renter_name: z.string().nullable().optional(),
  owner_name: z.string().nullable().optional(),
  pickup_city: z.string().nullable().optional(),
  dropoff_city: z.string().nullable().optional(),
  start_date: z.string().nullable().optional(),
  end_date: z.string().nullable().optional(),
  total_amount_tzs: z.number().default(0),
});
export type OwnerBooking = z.infer<typeof OwnerBookingSchema>;

export const OwnerBookingListSchema = z.array(OwnerBookingSchema);

export const NotificationsSummarySchema = z.object({
  unread_count: z.number().default(0),
});
export type NotificationsSummary = z.infer<typeof NotificationsSummarySchema>;

export const VehicleCategoriesResponseSchema = z.object({
  categories: z.array(z.string()).default([]),
});
export type VehicleCategoriesResponse = z.infer<typeof VehicleCategoriesResponseSchema>;
