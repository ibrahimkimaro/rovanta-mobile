import { apiGet, apiPost } from '@/lib/api-client';
import {
  AuthOrChallengeSchema,
  AuthResponseSchema,
  GenericStatusResponseSchema,
  UserPublicSchema,
  VerificationChallengeSchema,
  type AccountRole,
  type AuthOrChallenge,
  type AuthResponse,
  type GenericStatusResponse,
  type UserPublic,
  type VerificationChallenge,
} from '../schemas/auth-schemas';

export interface LoginPayload {
  email: string;
  password: string;
  remember_me: boolean;
}

export interface RegisterPayload {
  full_name: string;
  email: string;
  password: string;
  phone: string;
  verification_channel: 'email' | 'phone';
  account_type: AccountRole;
  city: string;
  preferred_language: 'en' | 'sw';
}

export interface VerifyAccountPayload {
  email: string;
  code: string;
  remember_me: boolean;
}

export interface ResetPasswordPayload {
  email: string;
  code: string;
  new_password: string;
}

export function loginRequest(
  payload: LoginPayload,
  signal?: AbortSignal
): Promise<AuthOrChallenge> {
  return apiPost('/api/auth/login', payload, {
    schema: AuthOrChallengeSchema,
    signal,
  });
}

export function registerRequest(
  payload: RegisterPayload,
  signal?: AbortSignal
): Promise<AuthOrChallenge> {
  return apiPost('/api/auth/register', payload, {
    schema: AuthOrChallengeSchema,
    signal,
  });
}

export function verifyAccountRequest(
  payload: VerifyAccountPayload,
  signal?: AbortSignal
): Promise<AuthResponse> {
  return apiPost('/api/auth/verify-account', payload, {
    schema: AuthResponseSchema,
    signal,
  });
}

export function resendVerificationRequest(
  email: string,
  signal?: AbortSignal
): Promise<VerificationChallenge> {
  return apiPost(
    '/api/auth/resend-verification',
    { email },
    {
      schema: VerificationChallengeSchema,
      signal,
    }
  );
}

export function forgotPasswordRequest(
  email: string,
  signal?: AbortSignal
): Promise<GenericStatusResponse> {
  return apiPost(
    '/api/auth/forgot-password',
    { email },
    {
      schema: GenericStatusResponseSchema,
      signal,
    }
  );
}

export function resetPasswordRequest(
  payload: ResetPasswordPayload,
  signal?: AbortSignal
): Promise<GenericStatusResponse> {
  return apiPost('/api/auth/reset-password', payload, {
    schema: GenericStatusResponseSchema,
    signal,
  });
}

export function fetchCurrentUser(signal?: AbortSignal): Promise<UserPublic> {
  return apiGet('/api/auth/me', {
    schema: UserPublicSchema,
    signal,
  });
}

export function logoutRequest(signal?: AbortSignal): Promise<GenericStatusResponse> {
  return apiPost(
    '/api/auth/logout',
    {},
    {
      schema: GenericStatusResponseSchema,
      signal,
    }
  );
}
