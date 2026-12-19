import { create } from 'zustand';
import { z } from 'zod';
import { getSecureItem, setSecureItem, StorageKeys } from '@/lib/storage';

export const ThemeModeSchema = z.enum(['dark', 'light', 'system']);
export type ThemeMode = z.infer<typeof ThemeModeSchema>;

interface ThemeState {
  mode: ThemeMode;
  hydrated: boolean;
  transitionTick: number;
  pendingMode: ThemeMode | null;
  hydrateTheme: () => Promise<void>;
  setMode: (mode: ThemeMode) => Promise<void>;
  commitPendingMode: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: 'system',
  hydrated: false,
  transitionTick: 0,
  pendingMode: null,

  hydrateTheme: async () => {
    try {
      const raw = await getSecureItem(StorageKeys.THEME_MODE);
      const parsed = ThemeModeSchema.safeParse(raw);
      set({
        mode: parsed.success ? parsed.data : 'system',
        hydrated: true,
      });
    } catch (err: unknown) {
      console.warn('[theme-store] Failed to hydrate theme:', err);
      set({ hydrated: true });
    }
  },

  setMode: async (mode) => {
    if (get().mode === mode) return;
    // Stage 1: trigger eye-adaptive veil BEFORE flipping colors so there is zero harsh flash
    set({
      pendingMode: mode,
      transitionTick: get().transitionTick + 1,
    });
    await setSecureItem(StorageKeys.THEME_MODE, mode);
  },

  commitPendingMode: () => {
    const next = get().pendingMode;
    if (next) {
      set({ mode: next, pendingMode: null });
    }
  },
}));
