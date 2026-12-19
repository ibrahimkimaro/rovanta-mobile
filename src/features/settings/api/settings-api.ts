import { apiPatch, apiPost } from '@/lib/api-client';
import {
  GenericStatusResponseSchema,
  UserPublicSchema,
  type AccountRole,
  type GenericStatusResponse,
  type UserPublic,
} from '@/features/auth/schemas/auth-schemas';

export interface ProfilePatchPayload {
  full_name?: string;
  phone?: string | null;
  city?: string | null;
  residential_address?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  business_name?: string | null;
  tin_number?: string | null;
  preferred_language?: 'en' | 'sw';
}

export function updateProfileRequest(
  payload: ProfilePatchPayload,
  signal?: AbortSignal
): Promise<UserPublic> {
  return apiPatch('/api/auth/profile', payload, {
    schema: UserPublicSchema,
    signal,
  });
}

export function changePasswordRequest(
  payload: { current_password: string; new_password: string },
  signal?: AbortSignal
): Promise<GenericStatusResponse> {
  return apiPost('/api/auth/change-password', payload, {
    schema: GenericStatusResponseSchema,
    signal,
  });
}

export function updatePreferencesRequest(
  preferences: Record<string, unknown>,
  signal?: AbortSignal
): Promise<UserPublic> {
  return apiPatch(
    '/api/auth/preferences',
    { preferences },
    {
      schema: UserPublicSchema,
      signal,
    }
  );
}

export function switchRoleRequest(role: AccountRole, signal?: AbortSignal): Promise<UserPublic> {
  return apiPost(
    '/api/auth/roles/switch',
    { role },
    {
      schema: UserPublicSchema,
      signal,
    }
  );
}

export function activateRoleRequest(
  payload: { role: AccountRole; business_name?: string; tin_number?: string },
  signal?: AbortSignal
): Promise<UserPublic> {
  return apiPost('/api/auth/roles/activate', payload, {
    schema: UserPublicSchema,
    signal,
  });
}
