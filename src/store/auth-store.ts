import { Image } from 'expo-image';
import { create } from 'zustand';
import {
  AuthResponseSchema,
  PersistedSessionSchema,
  type AuthResponse,
  type UserPublic,
  type VerificationChallenge,
} from '@/features/auth/schemas/auth-schemas';
import { Env } from '@/config/env';
import { resolveMediaUrl } from '@/lib/format';
import {
  deleteSecureItem,
  getSecureItem,
  getValidatedSecureJson,
  setSecureItem,
  setSecureJson,
  StorageKeys,
} from '@/lib/storage';

interface AuthState {
  isHydrated: boolean;
  hasSeenOnboarding: boolean;
  biometricEnabled: boolean;
  biometricUnlocked: boolean;
  savedEmail: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  chatToken: string | null;
  user: UserPublic | null;
  pendingChallenge: VerificationChallenge | null;

  hydrate: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  setSession: (auth: AuthResponse, options?: { enableBiometric?: boolean }) => Promise<void>;
  updateUser: (user: UserPublic) => Promise<void>;
  setBiometricEnabled: (enabled: boolean) => Promise<void>;
  unlockWithBiometric: () => void;
  setPendingChallenge: (challenge: VerificationChallenge | null) => void;
  clearSession: () => Promise<void>;
}

function prefetchUserAvatar(avatarUrl?: string | null): void {
  const resolved = resolveMediaUrl(avatarUrl);
  if (!resolved) return;
  void Image.prefetch(resolved, 'disk').catch((err: unknown) => {
    console.warn('[auth-store] Avatar prefetch failed:', err);
  });
}

export const useAuthStore = create<AuthState>((set) => ({
  isHydrated: false,
  hasSeenOnboarding: false,
  biometricEnabled: false,
  biometricUnlocked: false,
  savedEmail: null,
  accessToken: null,
  refreshToken: null,
  chatToken: null,
  user: null,
  pendingChallenge: null,

  hydrate: async () => {
    try {
      const [seenRaw, bioRaw, savedEmail, session] = await Promise.all([
        getSecureItem(StorageKeys.ONBOARDING_SEEN),
        getSecureItem(StorageKeys.BIOMETRIC_ENABLED),
        getSecureItem(StorageKeys.SAVED_EMAIL),
        getValidatedSecureJson(StorageKeys.SESSION, PersistedSessionSchema),
      ]);

      const biometricEnabled = bioRaw === '1';
      prefetchUserAvatar(session?.user.avatar_url);

      set({
        isHydrated: true,
        hasSeenOnboarding: seenRaw === '1',
        biometricEnabled,
        biometricUnlocked: !biometricEnabled,
        savedEmail,
        accessToken: session?.accessToken ?? null,
        refreshToken: session?.refreshToken ?? null,
        chatToken: session?.chatToken ?? null,
        user: session?.user ?? null,
      });

      // Forever mobile session refresh in background (uses refreshToken if accessToken aged)
      if (session?.accessToken || session?.refreshToken) {
        void fetch(`${Env.apiBaseUrl}/api/auth/session/refresh`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-Client-Platform': 'mobile',
            ...(session.accessToken ? { Authorization: `Bearer ${session.accessToken}` } : {}),
            ...(session.refreshToken ? { 'X-Refresh-Token': session.refreshToken } : {}),
          },
          body: JSON.stringify(
            session.refreshToken ? { refresh_token: session.refreshToken } : {}
          ),
        })
          .then(async (res) => {
            if (!res.ok) return;
            const json: unknown = await res.json();
            const parsed = AuthResponseSchema.safeParse(json);
            if (parsed.success) {
              await useAuthStore.getState().setSession(parsed.data);
            }
          })
          .catch(() => {
            // Offline or server temporarily unreachable — keep local session intact
          });
      }
    } catch (err: unknown) {
      console.warn('[auth-store] Hydration error:', err);
      set({ isHydrated: true });
    }
  },

  completeOnboarding: async () => {
    await setSecureItem(StorageKeys.ONBOARDING_SEEN, '1');
    set({ hasSeenOnboarding: true });
  },

  setSession: async (auth, options) => {
    const prevRefresh = useAuthStore.getState().refreshToken;
    const nextRefresh = auth.refresh_token ?? prevRefresh ?? null;
    await setSecureJson(StorageKeys.SESSION, {
      accessToken: auth.access_token,
      refreshToken: nextRefresh,
      chatToken: auth.chat_token,
      user: auth.user,
    });
    await setSecureItem(StorageKeys.SAVED_EMAIL, auth.user.email);
    prefetchUserAvatar(auth.user.avatar_url);

    if (typeof options?.enableBiometric === 'boolean') {
      await setSecureItem(StorageKeys.BIOMETRIC_ENABLED, options.enableBiometric ? '1' : '0');
    }

    set((prev) => ({
      accessToken: auth.access_token,
      refreshToken: nextRefresh,
      chatToken: auth.chat_token,
      user: auth.user,
      savedEmail: auth.user.email,
      pendingChallenge: null,
      biometricEnabled:
        typeof options?.enableBiometric === 'boolean'
          ? options.enableBiometric
          : prev.biometricEnabled,
      biometricUnlocked: true,
    }));
  },

  updateUser: async (user) => {
    prefetchUserAvatar(user.avatar_url);
    set({ user });
    const state = useAuthStore.getState();
    if (state.accessToken && state.chatToken) {
      await setSecureJson(StorageKeys.SESSION, {
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        chatToken: state.chatToken,
        user,
      });
    }
  },

  setBiometricEnabled: async (enabled) => {
    await setSecureItem(StorageKeys.BIOMETRIC_ENABLED, enabled ? '1' : '0');
    set({ biometricEnabled: enabled });
  },

  unlockWithBiometric: () => {
    set({ biometricUnlocked: true });
  },

  setPendingChallenge: (challenge) => {
    set({ pendingChallenge: challenge });
  },

  clearSession: async () => {
    await deleteSecureItem(StorageKeys.SESSION);
    set({
      accessToken: null,
      chatToken: null,
      user: null,
      pendingChallenge: null,
      biometricUnlocked: true,
    });
  },
}));
