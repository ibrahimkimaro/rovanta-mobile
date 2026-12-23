import axios, { type InternalAxiosRequestConfig } from 'axios';
import type { ZodType } from 'zod';
import { Env } from '@/config/env';
import { AuthResponseSchema } from '@/features/auth/schemas/auth-schemas';
import { mapApiError } from '@/lib/errors';
import { useAuthStore } from '@/store/auth-store';

export const httpClient = axios.create({
  baseURL: Env.apiBaseUrl,
  timeout: 20_000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'X-Client-Platform': 'mobile',
  },
});

httpClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshInFlight: Promise<string | null> | null = null;

async function silentRefreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;
  const { refreshToken, accessToken } = useAuthStore.getState();
  if (!refreshToken && !accessToken) return null;

  refreshInFlight = fetch(`${Env.apiBaseUrl}/api/auth/session/refresh`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-Client-Platform': 'mobile',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(refreshToken ? { 'X-Refresh-Token': refreshToken } : {}),
    },
    body: JSON.stringify(refreshToken ? { refresh_token: refreshToken } : {}),
  })
    .then(async (res) => {
      if (!res.ok) return null;
      const data: unknown = await res.json();
      const parsed = AuthResponseSchema.safeParse(data);
      if (!parsed.success) return null;
      await useAuthStore.getState().setSession(parsed.data);
      return parsed.data.access_token;
    })
    .catch(() => null)
    .finally(() => {
      refreshInFlight = null;
    });

  return refreshInFlight;
}

httpClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) {
      return Promise.reject(error);
    }
    const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
    if (!original || original._retried || original.url?.includes('/api/auth/')) {
      return Promise.reject(error);
    }
    original._retried = true;
    const nextToken = await silentRefreshAccessToken();
    if (!nextToken) {
      return Promise.reject(error);
    }
    original.headers.Authorization = `Bearer ${nextToken}`;
    return httpClient.request(original);
  }
);

interface RequestOptions<TResponse> {
  schema: ZodType<TResponse>;
  signal?: AbortSignal;
}

export async function apiGet<TResponse>(
  path: string,
  options: RequestOptions<TResponse>
): Promise<TResponse> {
  try {
    const response = await httpClient.get<unknown>(path, { signal: options.signal });
    return options.schema.parse(response.data);
  } catch (err: unknown) {
    throw mapApiError(err);
  }
}

export async function apiPost<TResponse, TBody extends object = Record<string, unknown>>(
  path: string,
  body: TBody,
  options: RequestOptions<TResponse>
): Promise<TResponse> {
  try {
    const response = await httpClient.post<unknown>(path, body, { signal: options.signal });
    return options.schema.parse(response.data);
  } catch (err: unknown) {
    throw mapApiError(err);
  }
}

export async function apiPatch<TResponse, TBody extends object = Record<string, unknown>>(
  path: string,
  body: TBody,
  options: RequestOptions<TResponse>
): Promise<TResponse> {
  try {
    const response = await httpClient.patch<unknown>(path, body, { signal: options.signal });
    return options.schema.parse(response.data);
  } catch (err: unknown) {
    throw mapApiError(err);
  }
}

export async function apiDelete<TResponse, TBody extends object = Record<string, unknown>>(
  path: string,
  body: TBody,
  options: RequestOptions<TResponse>
): Promise<TResponse> {
  try {
    const response = await httpClient.delete<unknown>(path, { data: body, signal: options.signal });
    return options.schema.parse(response.data);
  } catch (err: unknown) {
    throw mapApiError(err);
  }
}

export async function apiUploadFile<TResponse>(
  path: string,
  formData: FormData,
  options: RequestOptions<TResponse>
): Promise<TResponse> {
  try {
    const response = await httpClient.post<unknown>(path, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 45_000,
      signal: options.signal,
    });
    return options.schema.parse(response.data);
  } catch (err: unknown) {
    throw mapApiError(err);
  }
}
