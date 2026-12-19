import { Image } from 'expo-image';
import { create } from 'zustand';
import {
  PersistedSessionSchema,
  type AuthResponse,
  type UserPublic,
  type VerificationChallenge,
} from '@/features/auth/schemas/auth-schemas';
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
        chatToken: session?.chatToken ?? null,
        user: session?.user ?? null,
      });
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
    await setSecureJson(StorageKeys.SESSION, {
      accessToken: auth.access_token,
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
