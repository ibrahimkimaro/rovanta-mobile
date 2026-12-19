import { z } from 'zod';

export const LedgerEntrySchema = z.object({
  id: z.string(),
  entry_type: z.string().optional(),
  category: z.string().optional(),
  description: z.string().nullable().optional(),
  amount_tzs: z.number().default(0),
  status: z.string().optional(),
  reference: z.string().nullable().optional(),
  created_at: z.string().nullable().optional(),
});
export type LedgerEntry = z.infer<typeof LedgerEntrySchema>;

export const FinanceOverviewSchema = z.object({
  payable_balance_tzs: z.number().nullable().optional(),
  pending_settlements_tzs: z.number().nullable().optional(),
  total_earned_tzs: z.number().nullable().optional(),
  total_spent_tzs: z.number().nullable().optional(),
  amount_owed_tzs: z.number().nullable().optional(),
  ledger: z.array(LedgerEntrySchema).optional(),
  recent_ledger: z.array(LedgerEntrySchema).optional(),
});
export type FinanceOverview = z.infer<typeof FinanceOverviewSchema>;

export const BookingAgreementSchema = z.object({
  id: z.string(),
  booking_ref: z.string().nullable().optional(),
  status: z.string().default('REQUESTED'),
  vehicle_title: z.string().nullable().optional(),
  renter_name: z.string().nullable().optional(),
  start_date: z.string().nullable().optional(),
  end_date: z.string().nullable().optional(),
  total_amount_tzs: z.number().default(0),
  agreement_status: z.string().nullable().optional(),
  agreement_text: z.string().nullable().optional(),
  agreement_signed_at: z.string().nullable().optional(),
  payment_status: z.string().nullable().optional(),
  payment_method: z.string().nullable().optional(),
  mobile_money_provider: z.string().nullable().optional(),
});
export type BookingAgreement = z.infer<typeof BookingAgreementSchema>;

export const BookingAgreementListSchema = z.array(BookingAgreementSchema);
