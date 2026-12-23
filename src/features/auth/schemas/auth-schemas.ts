import { z } from 'zod';

export const AccountRoleSchema = z.enum(['individual', 'business', 'driver']);
export type AccountRole = z.infer<typeof AccountRoleSchema>;

export const UserPublicSchema = z.object({
  id: z.string().min(1),
  email: z.string().email(),
  account_verified: z.boolean().default(true),
  username: z.string(),
  full_name: z.string(),
  phone: z.string().nullable().optional(),
  account_type: z.string(),
  enabled_roles: z.array(z.string()).default([]),
  verification_status: z.string().default('UNVERIFIED'),
  owner_verification_status: z.string().default('UNVERIFIED'),
  business_name: z.string().nullable().optional(),
  tin_number: z.string().nullable().optional(),
  nida_or_passport: z.string().nullable().optional(),
  driving_licence_no: z.string().nullable().optional(),
  emergency_contact_name: z.string().nullable().optional(),
  emergency_contact_phone: z.string().nullable().optional(),
  residential_address: z.string().nullable().optional(),
  avatar_url: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  preferred_language: z.string().default('en'),
  preferences: z.record(z.string(), z.unknown()).optional(),
  is_admin: z.boolean().default(false),
});
export type UserPublic = z.infer<typeof UserPublicSchema>;

export const AuthResponseSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().nullable().optional(),
  chat_token: z.string().min(1),
  session_timeout_seconds: z.number().optional(),
  expires_at: z.number().nullable().optional(),
  user: UserPublicSchema,
});
export type AuthResponse = z.infer<typeof AuthResponseSchema>;

export const VerificationChallengeSchema = z.object({
  verification_required: z.literal(true),
  verification_method: z.string().optional(),
  email: z.string().email(),
  channel: z.enum(['email', 'phone']),
  destination_masked: z.string(),
  expires_at: z.string(),
  expired: z.boolean().optional(),
  code_active: z.boolean().optional(),
  message: z.string(),
});
export type VerificationChallenge = z.infer<typeof VerificationChallengeSchema>;

export const AuthOrChallengeSchema = z.union([AuthResponseSchema, VerificationChallengeSchema]);
export type AuthOrChallenge = z.infer<typeof AuthOrChallengeSchema>;

export const GenericStatusResponseSchema = z.object({
  status: z.string().optional(),
  message: z.string().optional(),
});
export type GenericStatusResponse = z.infer<typeof GenericStatusResponseSchema>;

export const PersistedSessionSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().nullable().optional(),
  chatToken: z.string().min(1),
  user: UserPublicSchema,
});
export type PersistedSession = z.infer<typeof PersistedSessionSchema>;

// Form validation schemas
export const LoginFormSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean(),
});
export type LoginFormValues = z.infer<typeof LoginFormSchema>;

export const RegisterFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full legal name').max(120),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .min(9, 'Enter a valid Tanzania phone number')
    .max(20),
  password: z
    .string()
    .min(8, 'Use at least 8 characters')
    .max(128),
  accountType: AccountRoleSchema,
  city: z.string().trim().min(2, 'Enter your city'),
});
export type RegisterFormValues = z.infer<typeof RegisterFormSchema>;

export const VerifyOtpFormSchema = z.object({
  code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
});
export type VerifyOtpFormValues = z.infer<typeof VerifyOtpFormSchema>;

export const ForgotPasswordFormSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});
export type ForgotPasswordFormValues = z.infer<typeof ForgotPasswordFormSchema>;

export const ResetPasswordFormSchema = z
  .object({
    email: z.string().trim().email('Enter a valid email address'),
    code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit reset code'),
    newPassword: z.string().min(8, 'Use at least 8 characters').max(128),
    confirmPassword: z.string().min(8, 'Confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
export type ResetPasswordFormValues = z.infer<typeof ResetPasswordFormSchema>;

export function isVerificationChallenge(
  result: AuthOrChallenge
): result is VerificationChallenge {
  return 'verification_required' in result && result.verification_required === true;
}
