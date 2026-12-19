import { apiGet, apiPost } from '@/lib/api-client';
import {
  GenericStatusResponseSchema,
  type GenericStatusResponse,
} from '@/features/auth/schemas/auth-schemas';
import {
  BookingAgreementListSchema,
  BookingAgreementSchema,
  FinanceOverviewSchema,
  type BookingAgreement,
  type FinanceOverview,
} from '../schemas/finance-schemas';

export function fetchFinanceOverview(signal?: AbortSignal): Promise<FinanceOverview> {
  return apiGet('/api/monetization/me/overview', {
    schema: FinanceOverviewSchema,
    signal,
  });
}

export function fetchBookingAgreements(signal?: AbortSignal): Promise<BookingAgreement[]> {
  return apiGet('/api/bookings', {
    schema: BookingAgreementListSchema,
    signal,
  });
}

export function generateAgreementRequest(
  bookingId: string,
  signal?: AbortSignal
): Promise<BookingAgreement> {
  return apiPost(
    `/api/bookings/${encodeURIComponent(bookingId)}/generate-agreement`,
    {},
    { schema: BookingAgreementSchema, signal }
  );
}

export function requestAgreementOtp(
  bookingId: string,
  signal?: AbortSignal
): Promise<GenericStatusResponse> {
  return apiPost(
    `/api/bookings/${encodeURIComponent(bookingId)}/sign-otp`,
    {},
    { schema: GenericStatusResponseSchema, signal }
  );
}

export function signAgreementRequest(
  bookingId: string,
  payload: { otp_code: string; signer_name: string },
  signal?: AbortSignal
): Promise<BookingAgreement> {
  return apiPost(
    `/api/bookings/${encodeURIComponent(bookingId)}/sign`,
    payload,
    { schema: BookingAgreementSchema, signal }
  );
}
