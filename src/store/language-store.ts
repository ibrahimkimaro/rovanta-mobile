import { create } from 'zustand';
import { getSecureItem, setSecureItem, StorageKeys } from '@/lib/storage';

export type AppLanguage = 'en' | 'sw';

interface LanguageState {
  language: AppLanguage;
  hydrateLanguage: () => Promise<void>;
  setLanguage: (lang: AppLanguage) => Promise<void>;
  toggleLanguage: () => Promise<void>;
}

export const useLanguageStore = create<LanguageState>((set, get) => ({
  language: 'en',

  hydrateLanguage: async () => {
    try {
      const saved = await getSecureItem(StorageKeys.LANGUAGE);
      if (saved === 'sw' || saved === 'en') {
        set({ language: saved });
      }
    } catch {
      // Fallback to English
    }
  },

  setLanguage: async (lang) => {
    set({ language: lang });
    try {
      await setSecureItem(StorageKeys.LANGUAGE, lang);
    } catch {
      // Non-blocking persistence
    }
  },

  toggleLanguage: async () => {
    const next: AppLanguage = get().language === 'en' ? 'sw' : 'en';
    await get().setLanguage(next);
  },
}));
