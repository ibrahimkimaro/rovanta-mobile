import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { ZodType } from 'zod';

export const StorageKeys = {
  SESSION: 'rovanta_auth_session_v1',
  ONBOARDING_SEEN: 'rovanta_onboarding_seen_v1',
  BIOMETRIC_ENABLED: 'rovanta_biometric_enabled_v1',
  SAVED_EMAIL: 'rovanta_saved_email_v1',
  THEME_MODE: 'rovanta_theme_mode_v1',
  LANGUAGE: 'rovanta_language_v1',
} as const;

export type StorageKey = (typeof StorageKeys)[keyof typeof StorageKeys];

const FALLBACK_PREFIX = 'rovanta_fallback_';

export async function setSecureItem(key: StorageKey, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(key, value);
    }
    return;
  }
  try {
    await SecureStore.setItemAsync(key, value, {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    });
    await AsyncStorage.removeItem(`${FALLBACK_PREFIX}${key}`).catch(() => {});
  } catch (err: unknown) {
    console.warn(`[storage] SecureStore.setItemAsync fallback for "${key}":`, err);
    await AsyncStorage.setItem(`${FALLBACK_PREFIX}${key}`, value);
  }
}

export async function getSecureItem(key: StorageKey): Promise<string | null> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage.getItem(key);
    }
    return null;
  }
  try {
    const val = await SecureStore.getItemAsync(key);
    if (val !== null) return val;
  } catch (err: unknown) {
    console.warn(`[storage] SecureStore.getItemAsync fallback for "${key}":`, err);
  }
  try {
    return await AsyncStorage.getItem(`${FALLBACK_PREFIX}${key}`);
  } catch {
    return null;
  }
}

export async function deleteSecureItem(key: StorageKey): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.removeItem(key);
    }
    return;
  }
  await Promise.all([
    SecureStore.deleteItemAsync(key).catch(() => {}),
    AsyncStorage.removeItem(`${FALLBACK_PREFIX}${key}`).catch(() => {}),
  ]);
}

export async function getValidatedSecureJson<T>(
  key: StorageKey,
  schema: ZodType<T>
): Promise<T | null> {
  try {
    const raw = await getSecureItem(key);
    if (!raw) return null;
    const parsedJson: unknown = JSON.parse(raw);
    const result = schema.safeParse(parsedJson);
    if (!result.success) {
      await deleteSecureItem(key);
      return null;
    }
    return result.data;
  } catch (err: unknown) {
    console.warn(`[storage] Failed to read validated key "${key}":`, err);
    return null;
  }
}

export async function setSecureJson<T>(key: StorageKey, value: T): Promise<void> {
  await setSecureItem(key, JSON.stringify(value));
}
