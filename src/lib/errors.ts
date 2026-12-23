import axios from 'axios';
import { z, ZodError } from 'zod';

export type AppErrorCode =
  | 'NETWORK_OFFLINE'
  | 'TIMEOUT'
  | 'CANCELLED'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'EXPIRED'
  | 'RATE_LIMITED'
  | 'VALIDATION'
  | 'SCHEMA_MISMATCH'
  | 'SERVER'
  | 'UNKNOWN';

export class AppError extends Error {
  public readonly code: AppErrorCode;
  public readonly status?: number;

  constructor(message: string, code: AppErrorCode, options?: { status?: number }) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = options?.status;
  }
}

const FastApiValidationItemSchema = z.object({
  msg: z.string().optional(),
});

const FastApiErrorBodySchema = z.object({
  detail: z.union([z.string(), z.array(FastApiValidationItemSchema)]).optional(),
  message: z.string().optional(),
});

function extractBackendMessage(data: unknown): string | null {
  const parsed = FastApiErrorBodySchema.safeParse(data);
  if (!parsed.success) return null;
  const { detail, message } = parsed.data;
  if (typeof detail === 'string' && detail.trim().length > 0) {
    return detail.trim();
  }
  if (Array.isArray(detail) && detail.length > 0) {
    const firstMsg = detail[0]?.msg;
    if (typeof firstMsg === 'string' && firstMsg.trim().length > 0) {
      return firstMsg.trim();
    }
  }
  if (typeof message === 'string' && message.trim().length > 0) {
    return message.trim();
  }
  return null;
}

export function mapApiError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof ZodError) {
    const firstIssue = error.issues[0];
    return new AppError(
      firstIssue?.message || 'Unexpected data format received from server.',
      'SCHEMA_MISMATCH'
    );
  }

  if (axios.isCancel(error)) {
    return new AppError('Request was cancelled.', 'CANCELLED');
  }

  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return new AppError(
        'The server is taking too long to respond. Please try again.',
        'TIMEOUT'
      );
    }

    if (!error.response) {
      return new AppError(
        'Unable to reach MyRydeLink servers. Check your internet connection.',
        'NETWORK_OFFLINE'
      );
    }

    const status = error.response.status;
    const serverMsg = extractBackendMessage(error.response.data);

    if (status === 401) {
      return new AppError(serverMsg || 'Invalid email or password.', 'UNAUTHORIZED', { status });
    }
    if (status === 403) {
      return new AppError(serverMsg || 'You do not have permission for this action.', 'FORBIDDEN', {
        status,
      });
    }
    if (status === 404) {
      return new AppError(serverMsg || 'Requested resource was not found.', 'NOT_FOUND', {
        status,
      });
    }
    if (status === 410) {
      return new AppError(
        serverMsg || 'This verification code has expired. Please request a new one.',
        'EXPIRED',
        { status }
      );
    }
    if (status === 422 || status === 400) {
      return new AppError(serverMsg || 'Please check your details and try again.', 'VALIDATION', {
        status,
      });
    }
    if (status === 429) {
      return new AppError(
        serverMsg || 'Too many attempts. Please wait a moment before trying again.',
        'RATE_LIMITED',
        { status }
      );
    }
    if (status >= 500) {
      return new AppError(
        serverMsg || 'MyRydeLink is temporarily busy. Please try again shortly.',
        'SERVER',
        { status }
      );
    }
    return new AppError(serverMsg || 'Something went wrong. Please try again.', 'UNKNOWN', {
      status,
    });
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return new AppError(error.message, 'UNKNOWN');
  }

  return new AppError('An unexpected error occurred. Please try again.', 'UNKNOWN');
}
