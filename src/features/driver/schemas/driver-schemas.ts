import { z } from 'zod';

export const DriverBookingSchema = z.object({
  id: z.string(),
  booking_ref: z.string().nullable().optional(),
  role: z.string().optional(),
  status: z.string().default('REQUESTED'),
  service_type: z.string().nullable().optional(),
  pickup_location: z.string().nullable().optional(),
  dropoff_location: z.string().nullable().optional(),
  customer_name: z.string().nullable().optional(),
  total_amount_tzs: z.number().default(0),
  created_at: z.string().nullable().optional(),
});
export type DriverBooking = z.infer<typeof DriverBookingSchema>;

export const DriverBookingListSchema = z.array(DriverBookingSchema);

export const DriverProfileStatsSchema = z.object({
  is_available: z.boolean().nullable().optional(),
  is_online: z.boolean().nullable().optional(),
  application_status: z.string().nullable().optional(),
  verification_status: z.string().nullable().optional(),
  rating_avg: z.number().nullable().optional(),
  rating_average: z.number().nullable().optional(),
  completed_trips: z.number().nullable().optional(),
  completed_bookings_count: z.number().nullable().optional(),
  total_trips: z.number().nullable().optional(),
  total_earnings_tzs: z.number().nullable().optional(),
  city: z.string().nullable().optional(),
  base_city: z.string().nullable().optional(),
});
export type DriverProfileStats = z.infer<typeof DriverProfileStatsSchema>;

export const DriverDashboardSchema = z.object({
  profile: DriverProfileStatsSchema.optional(),
  stats: z
    .object({
      total_earnings_tzs: z.number().nullable().optional(),
      completed_trips: z.number().nullable().optional(),
      pending_requests: z.number().nullable().optional(),
    })
    .optional(),
  total_earnings_tzs: z.number().nullable().optional(),
  completed_trips: z.number().nullable().optional(),
  pending_requests: z.number().nullable().optional(),
});
export type DriverDashboard = z.infer<typeof DriverDashboardSchema>;
