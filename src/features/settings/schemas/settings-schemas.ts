import { z } from 'zod';

export const ProfileFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  phone: z.string().trim().max(24),
  city: z.string().trim().max(80),
  residentialAddress: z.string().trim().max(200),
  emergencyContactName: z.string().trim().max(120),
  emergencyContactPhone: z.string().trim().max(24),
  businessName: z.string().trim().max(160),
  tinNumber: z.string().trim().max(64),
  preferredLanguage: z.enum(['en', 'sw']),
});
export type ProfileFormValues = z.infer<typeof ProfileFormSchema>;

export const ChangePasswordFormSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
    confirmPassword: z.string().min(8, 'Confirm your new password'),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: 'New passwords do not match',
    path: ['confirmPassword'],
  });
export type ChangePasswordFormValues = z.infer<typeof ChangePasswordFormSchema>;

export const NotificationPrefsSchema = z.object({
  booking_updates: z.boolean().default(true),
  chat_alerts: z.boolean().default(true),
  marketing_offers: z.boolean().default(false),
});
export type NotificationPrefs = z.infer<typeof NotificationPrefsSchema>;
