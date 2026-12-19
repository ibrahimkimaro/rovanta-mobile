import { useCallback } from 'react';
import { useLanguageStore, type AppLanguage } from '@/store/language-store';
import { enMessages, type TranslationKey } from './messages/en';
import { swMessages } from './messages/sw';

const DICTIONARIES: Record<AppLanguage, Record<TranslationKey, string>> = {
  en: enMessages,
  sw: swMessages,
};

export function useTranslation() {
  const language = useLanguageStore((s) => s.language);
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  const toggleLanguage = useLanguageStore((s) => s.toggleLanguage);

  const t = useCallback(
    (key: TranslationKey): string => DICTIONARIES[language][key] ?? enMessages[key],
    [language]
  );

  return { t, language, setLanguage, toggleLanguage };
}
