import axios from 'axios';
import type { ZodType } from 'zod';
import { Env } from '@/config/env';
import { mapApiError } from '@/lib/errors';
import { useAuthStore } from '@/store/auth-store';

export const httpClient = axios.create({
  baseURL: Env.apiBaseUrl,
  timeout: 20_000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

httpClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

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
