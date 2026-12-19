import { z } from 'zod';

const EnvSchema = z.object({
  apiBaseUrl: z.string().url(),
});

const rawApiUrl = (process.env.EXPO_PUBLIC_API_URL ?? 'https://revanta-backend.onrender.com').replace(
  /\/+$/,
  ''
);

const parsed = EnvSchema.safeParse({ apiBaseUrl: rawApiUrl });

export const Env = {
  apiBaseUrl: parsed.success ? parsed.data.apiBaseUrl : 'https://revanta-backend.onrender.com',
} as const;
