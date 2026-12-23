import { apiGet, apiPatch, apiPost, apiUploadFile } from '@/lib/api-client';
import {
  BookingDetailSchema,
  BookingPaymentDetailSchema,
  PaymentEvidenceUploadSchema,
  SignOtpResponseSchema,
  type BookingDetail,
  type BookingPaymentDetail,
  type PaymentEvidenceUpload,
  type SignOtpResponse,
} from '../schemas/booking-detail-schemas';

export type BookingLifecycleStatus =
  | 'OWNER_APPROVED'
  | 'CANCELLED'
  | 'ACTIVE'
  | 'COMPLETED';

export function fetchBookingDetail(
  bookingId: string,
  signal?: AbortSignal
): Promise<BookingDetail> {
  return apiGet(`/api/bookings/${encodeURIComponent(bookingId)}`, {
    schema: BookingDetailSchema,
    signal,
  });
}

export function updateBookingLifecycleStatus(
  bookingId: string,
  status: BookingLifecycleStatus,
  handoverPin?: string
): Promise<BookingDetail> {
  return apiPatch(
    `/api/bookings/${encodeURIComponent(bookingId)}/status`,
    {
      status,
      handover_pin: handoverPin || undefined,
    },
    { schema: BookingDetailSchema }
  );
}

export function requestSigningOtp(bookingId: string): Promise<SignOtpResponse> {
  return apiPost(
    `/api/bookings/${encodeURIComponent(bookingId)}/sign-otp`,
    {},
    { schema: SignOtpResponseSchema }
  );
}

export function signBookingAgreement(
  bookingId: string,
  legalName: string,
  otpCode: string
): Promise<BookingDetail> {
  return apiPost(
    `/api/bookings/${encodeURIComponent(bookingId)}/sign`,
    {
      legal_name: legalName,
      consent_accepted: true,
      method: 'otp',
      otp_code: otpCode.trim(),
    },
    { schema: BookingDetailSchema }
  );
}

export function fetchBookingPaymentDetail(
  bookingId: string,
  signal?: AbortSignal
): Promise<BookingPaymentDetail> {
  return apiGet(`/api/payments/bookings/${encodeURIComponent(bookingId)}`, {
    schema: BookingPaymentDetailSchema,
    signal,
  });
}

export function uploadPaymentEvidenceFile(
  uri: string,
  mimeType: string,
  fileName: string
): Promise<PaymentEvidenceUpload> {
  const formData = new FormData();
  const filePart: { uri: string; name: string; type: string } = {
    uri,
    name: fileName,
    type: mimeType,
  };
  formData.append('file', filePart as unknown as Blob);
  return apiUploadFile('/api/uploads/payment-evidence', formData, {
    schema: PaymentEvidenceUploadSchema,
  });
}

export interface SubmitPaymentPayload {
  mobile_money_provider: string;
  payer_phone: string;
  amount_tzs: number;
  evidence_path?: string;
  evidence_filename?: string;
  evidence_mime?: string;
  evidence_size?: number;
  notes?: string;
}

export function submitBookingPayment(
  bookingId: string,
  payload: SubmitPaymentPayload
): Promise<BookingPaymentDetail> {
  return apiPost(
    `/api/payments/bookings/${encodeURIComponent(bookingId)}/submit`,
    payload,
    { schema: BookingPaymentDetailSchema }
  );
}

export function confirmBookingPayment(
  bookingId: string,
  submissionId?: string,
  amountReceivedTzs?: number
): Promise<BookingPaymentDetail> {
  return apiPost(
    `/api/payments/bookings/${encodeURIComponent(bookingId)}/confirm`,
    {
      submission_id: submissionId,
      amount_received_tzs: amountReceivedTzs,
      confirmation_acknowledged: true,
    },
    { schema: BookingPaymentDetailSchema }
  );
}

export function rejectBookingPayment(
  bookingId: string,
  submissionId: string,
  reason: string
): Promise<BookingPaymentDetail> {
  return apiPost(
    `/api/payments/bookings/${encodeURIComponent(bookingId)}/reject`,
    {
      submission_id: submissionId,
      reason,
    },
    { schema: BookingPaymentDetailSchema }
  );
}

export function submitBookingReview(
  bookingId: string,
  rating: number,
  reviewText: string
): Promise<BookingDetail> {
  return apiPost(
    `/api/bookings/${encodeURIComponent(bookingId)}/review`,
    {
      rating,
      review_text: reviewText.trim(),
    },
    { schema: BookingDetailSchema }
  );
}
