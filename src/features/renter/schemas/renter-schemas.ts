import { z } from 'zod';

const RawPublicDriverSchema = z.object({
  id: z.string().optional(),
  profile_id: z.string().optional(),
  user_id: z.string().optional(),
  driver_user_id: z.string().optional(),
  display_name: z.string().nullable().optional(),
  full_name: z.string().nullable().optional(),
  avatar_url: z.string().nullable().optional(),
  profile_photo_url: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  base_city: z.string().nullable().optional(),
  rating_avg: z.number().nullable().optional(),
  completed_trips: z.number().nullable().optional(),
  completed_bookings_count: z.number().nullable().optional(),
  daily_rate_tzs: z.number().nullable().optional(),
  estimated_price_tzs: z.number().nullable().optional(),
  is_online: z.boolean().nullable().optional(),
  is_available: z.boolean().nullable().optional(),
  is_verified: z.boolean().nullable().optional(),
  verification_status: z.string().nullable().optional(),
  licence_categories: z.array(z.string()).nullable().optional(),
  distance_km: z.number().nullable().optional(),
  eta_minutes: z.number().nullable().optional(),
  approx_lat: z.number().nullable().optional(),
  approx_lng: z.number().nullable().optional(),
  badges: z.array(z.string()).nullable().optional(),
});

export const PublicDriverSchema = RawPublicDriverSchema.transform((d) => ({
  id: d.profile_id ?? d.id ?? d.driver_user_id ?? d.user_id ?? '',
  user_id: d.driver_user_id ?? d.user_id ?? d.profile_id ?? d.id ?? '',
  display_name: d.display_name ?? d.full_name ?? 'Pro Driver',
  full_name: d.full_name ?? d.display_name ?? 'Pro Driver',
  avatar_url: d.profile_photo_url ?? d.avatar_url ?? null,
  city: d.base_city ?? d.city ?? 'Dar es Salaam',
  rating_avg: d.rating_avg ?? 5.0,
  completed_trips: d.completed_bookings_count ?? d.completed_trips ?? 0,
  daily_rate_tzs: d.estimated_price_tzs ?? d.daily_rate_tzs ?? 60000,
  is_online: Boolean(d.is_available ?? d.is_online),
  is_verified: Boolean(d.is_verified ?? (d.badges && d.badges.length > 0)),
  verification_status: d.verification_status ?? 'VERIFIED',
  licence_categories: d.licence_categories ?? ['B'],
  distance_km: d.distance_km ?? null,
  eta_minutes: d.eta_minutes ?? null,
  approx_lat: d.approx_lat ?? null,
  approx_lng: d.approx_lng ?? null,
}));
export type PublicDriver = z.infer<typeof PublicDriverSchema>;

export const DiscoverDriversResponseSchema = z.union([
  z.array(PublicDriverSchema),
  z.object({ drivers: z.array(PublicDriverSchema) }).transform((d) => d.drivers),
]);

export const LocationSuggestionSchema = z.object({
  label: z.string().optional(),
  name: z.string().optional(),
  display_name: z.string().optional(),
  city: z.string().nullable().optional(),
  lat: z.number(),
  lng: z.number(),
});
export type LocationSuggestion = z.infer<typeof LocationSuggestionSchema>;

export const LocationSearchResponseSchema = z.object({
  results: z.array(LocationSuggestionSchema).default([]),
});

export const RouteCalculateResponseSchema = z.object({
  distance_km: z.number().default(0),
  duration_min: z.number().default(0),
  provider: z.string().optional(),
  geometry: z
    .object({
      type: z.string().optional(),
      coordinates: z.array(z.tuple([z.number(), z.number()])).default([]),
    })
    .optional(),
});
export type RouteCalculateResponse = z.infer<typeof RouteCalculateResponseSchema>;
