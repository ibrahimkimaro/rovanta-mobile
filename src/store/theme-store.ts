import { create } from 'zustand';
import { z } from 'zod';
import { getSecureItem, setSecureItem, StorageKeys } from '@/lib/storage';

export const ThemeModeSchema = z.enum(['dark', 'light', 'system']);
export type ThemeMode = z.infer<typeof ThemeModeSchema>;

interface ThemeState {
  mode: ThemeMode;
  hydrated: boolean;
  transitionTick: number;
  transitionTarget: 'dark' | 'light' | null;
  hydrateTheme: () => Promise<void>;
  setMode: (mode: ThemeMode) => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: 'system',
  hydrated: false,
  transitionTick: 0,
  transitionTarget: null,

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
    const target: 'dark' | 'light' | null =
      mode === 'dark' ? 'dark' : mode === 'light' ? 'light' : null;
    set({
      mode,
      transitionTick: get().transitionTick + 1,
      transitionTarget: target,
    });
    await setSecureItem(StorageKeys.THEME_MODE, mode);
  },
}));
