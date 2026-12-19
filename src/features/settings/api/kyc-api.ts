import { z } from 'zod';
import { apiGet, apiPost, apiUploadFile } from '@/lib/api-client';

export const KycDocTypeSchema = z.enum(['nida', 'driving_licence', 'insurance', 'latra']);
export type KycDocType = z.infer<typeof KycDocTypeSchema>;

export const VerificationDocumentSchema = z.object({
  id: z.string(),
  doc_type: z.string(),
  doc_label: z.string().default('Document'),
  document_number: z.string().nullable().optional(),
  document_number_masked: z.string().nullable().optional(),
  has_image: z.boolean().default(false),
  image_filename: z.string().nullable().optional(),
  image_mime: z.string().nullable().optional(),
  has_back_image: z.boolean().default(false),
  back_image_filename: z.string().nullable().optional(),
  back_image_mime: z.string().nullable().optional(),
  expires_at: z.string().nullable().optional(),
  status: z.string().default('PENDING_REVIEW'),
  admin_note: z.string().nullable().optional(),
  reviewed_by_name: z.string().nullable().optional(),
  deletion_requested_at: z.string().nullable().optional(),
  files_purged_at: z.string().nullable().optional(),
  submitted_at: z.string().nullable().optional(),
  reviewed_at: z.string().nullable().optional(),
});
export type VerificationDocument = z.infer<typeof VerificationDocumentSchema>;

const VerificationDocListSchema = z.array(VerificationDocumentSchema);

const AccessTicketSchema = z.object({
  ticket: z.string(),
  expires_in: z.number().optional(),
  url: z.string().min(1),
});

const DeletionResponseSchema = z.object({
  id: z.string().optional(),
  status: z.string().optional(),
  message: z.string().optional(),
});

export function fetchMyVerificationDocuments(
  signal?: AbortSignal
): Promise<VerificationDocument[]> {
  return apiGet('/api/verifications/me', {
    schema: VerificationDocListSchema,
    signal,
  });
}

export function fetchDocumentAccessTicket(
  docId: string,
  side: 'front' | 'back',
  signal?: AbortSignal
): Promise<{ ticket: string; url: string }> {
  return apiPost(
    `/api/verifications/${encodeURIComponent(docId)}/access-ticket?side=${side}`,
    {},
    { schema: AccessTicketSchema, signal }
  );
}

export function requestDocumentDeletion(
  docId: string,
  reason: string,
  signal?: AbortSignal
): Promise<void> {
  return apiPost(
    `/api/verifications/${encodeURIComponent(docId)}/request-deletion`,
    { reason },
    { schema: DeletionResponseSchema, signal }
  ).then(() => undefined);
}

export interface SubmitKycDocInput {
  docType: KycDocType;
  documentNumber: string;
  expiresAt?: string;
  frontFile?: { uri: string; name: string; type: string } | null;
  backFile?: { uri: string; name: string; type: string } | null;
}

export const LivenessResultSchema = z.object({
  triage: z.enum(['GREEN', 'YELLOW', 'RED']).default('YELLOW'),
  confidence_score: z.number().default(70),
  checks: z
    .object({
      live_person: z.boolean().default(true),
      challenge_matched: z.boolean().default(true),
      clear_lighting: z.boolean().default(true),
      no_spoof_detected: z.boolean().default(true),
      id_match: z.boolean().nullable().optional(),
    })
    .optional(),
  summary: z.string().default('Selfie liveness submitted for review.'),
  stored_evidence_id: z.string().optional(),
  checked_at: z.string().optional(),
});
export type LivenessResult = z.infer<typeof LivenessResultSchema>;

export function submitSelfieLivenessRequest(
  input: {
    challengePrompt: string;
    frame1Uri: string;
    frame2Uri: string;
  },
  signal?: AbortSignal
): Promise<LivenessResult> {
  const formData = new FormData();
  formData.append('challenge_prompt', input.challengePrompt);
  formData.append('frame_1', {
    uri: input.frame1Uri,
    name: `liveness_straight_${Date.now()}.jpg`,
    type: 'image/jpeg',
  } as unknown as Blob);
  formData.append('frame_2', {
    uri: input.frame2Uri,
    name: `liveness_challenge_${Date.now()}.jpg`,
    type: 'image/jpeg',
  } as unknown as Blob);

  return apiUploadFile('/api/verifications/liveness-check', formData, {
    schema: LivenessResultSchema,
    signal,
  });
}

export function submitVerificationDocumentRequest(
  input: SubmitKycDocInput,
  signal?: AbortSignal
): Promise<VerificationDocument> {
  const formData = new FormData();
  formData.append('doc_type', input.docType);
  formData.append('document_number', input.documentNumber.trim());
  formData.append('consent_accepted', 'true');
  if (input.expiresAt?.trim()) {
    formData.append('expires_at', input.expiresAt.trim());
  }
  if (input.frontFile) {
    formData.append('file', input.frontFile as unknown as Blob);
  }
  if (input.backFile) {
    formData.append('back_file', input.backFile as unknown as Blob);
  }
  return apiUploadFile('/api/verifications/submit', formData, {
    schema: VerificationDocumentSchema,
    signal,
  });
}
