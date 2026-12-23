import { z } from 'zod';

const CounterpartyInfoSchema = z
  .object({
    id: z.string(),
    full_name: z.string(),
    business_name: z.string().nullable().optional(),
    email: z.string().nullable().optional(),
    phone: z.string().nullable().optional(),
    avatar_url: z.string().nullable().optional(),
    city: z.string().nullable().optional(),
    verification_status: z.string().nullable().optional(),
  })
  .nullable()
  .optional();

export const BookingDetailSchema = z.object({
  id: z.string(),
  booking_ref: z.string(),
  vehicle_id: z.string(),
  renter_id: z.string(),
  owner_id: z.string(),
  start_date: z.string(),
  end_date: z.string(),
  pickup_city: z.string(),
  dropoff_city: z.string(),
  rental_mode: z.string().default('self_drive'),
  pricing_mode: z.string().nullable().optional(),
  estimated_hours: z.number().nullable().optional(),
  estimated_km: z.number().nullable().optional(),
  intended_zone: z.string().nullable().optional(),
  base_amount_tzs: z.number().default(0),
  addons_amount_tzs: z.number().default(0),
  one_way_fee_tzs: z.number().default(0),
  deposit_tzs: z.number().default(0),
  total_amount_tzs: z.number().default(0),
  payment_method: z.string().default('MOBILE_MONEY'),
  payment_status: z.string().nullable().optional(),
  status: z.string().default('REQUESTED'),
  handover_pin: z.string().nullable().optional(),
  owner_signed_at: z.string().nullable().optional(),
  renter_signed_at: z.string().nullable().optional(),
  agreement_hash: z.string().nullable().optional(),
  agreement_pdf_available: z.boolean().optional(),
  custom_agreement_text: z.string().nullable().optional(),
  fuel_policy: z.string().nullable().optional(),
  late_fee_per_day_tzs: z.number().nullable().optional(),
  deposit_status: z.string().nullable().optional(),
  receipt_number: z.string().nullable().optional(),
  rating: z.number().nullable().optional(),
  review_text: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  vehicle_title: z.string().nullable().optional(),
  vehicle_plate: z.string().nullable().optional(),
  vehicle_image: z.string().nullable().optional(),
  renter_name: z.string().nullable().optional(),
  owner_name: z.string().nullable().optional(),
  renter_info: CounterpartyInfoSchema,
  owner_info: CounterpartyInfoSchema,
  role: z.enum(['owner', 'renter']).nullable().optional(),
});
export type BookingDetail = z.infer<typeof BookingDetailSchema>;

export const SignOtpResponseSchema = z.object({
  status: z.string(),
  sent_to: z.string().nullable().optional(),
  email_sent: z.boolean().optional(),
  demo_otp: z.string().nullable().optional(),
});
export type SignOtpResponse = z.infer<typeof SignOtpResponseSchema>;

export const PaymentSubmissionSchema = z.object({
  id: z.string(),
  mobile_money_provider: z.string().nullable().optional(),
  payer_phone: z.string().nullable().optional(),
  amount_tzs: z.number().default(0),
  status: z.string().default('PENDING'),
  notes: z.string().nullable().optional(),
  rejection_reason: z.string().nullable().optional(),
  evidence_filename: z.string().nullable().optional(),
  submitted_at: z.string().nullable().optional(),
});
export type PaymentSubmission = z.infer<typeof PaymentSubmissionSchema>;

export const DigitalReceiptSchema = z
  .object({
    receipt_number: z.string(),
    verification_token: z.string().nullable().optional(),
    amount_paid_tzs: z.number().default(0),
    issued_at: z.string().nullable().optional(),
  })
  .nullable()
  .optional();

export const BookingPaymentDetailSchema = z.object({
  booking_id: z.string(),
  booking_ref: z.string().nullable().optional(),
  booking_status: z.string().nullable().optional(),
  payment_method: z.string().default('MOBILE_MONEY'),
  payment_status: z.string().default('UNPAID'),
  amount_due_tzs: z.number().default(0),
  amount_paid_tzs: z.number().default(0),
  remaining_tzs: z.number().default(0),
  owner_account_name: z.string().nullable().optional(),
  owner_provider: z.string().nullable().optional(),
  owner_mobile_number: z.string().nullable().optional(),
  mobile_money_provider: z.string().nullable().optional(),
  confirmed_at: z.string().nullable().optional(),
  locked: z.boolean().optional(),
  submissions: z.array(PaymentSubmissionSchema).default([]),
  receipt: DigitalReceiptSchema,
});
export type BookingPaymentDetail = z.infer<typeof BookingPaymentDetailSchema>;

export const PaymentEvidenceUploadSchema = z.object({
  evidence_path: z.string(),
  evidence_filename: z.string(),
  evidence_mime: z.string(),
  evidence_size: z.number(),
});
export type PaymentEvidenceUpload = z.infer<typeof PaymentEvidenceUploadSchema>;
