import { useCallback, useEffect, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth-store';
import { useLanguageStore, type AppLanguage } from '@/store/language-store';
import { updateProfileRequest } from '../api/settings-api';

export function useQuickLanguage() {
  const language = useLanguageStore((s) => s.language);
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  const updateUser = useAuthStore((s) => s.updateUser);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const mutation = useMutation({
    mutationFn: async (nextLang: AppLanguage) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return updateProfileRequest({ preferred_language: nextLang }, controller.signal);
    },
    onSuccess: async (updated) => {
      await updateUser(updated);
    },
  });

  const toggleLanguage = useCallback(() => {
    const next: AppLanguage = language === 'en' ? 'sw' : 'en';
    // 0 ms instant local switch — zero lag, zero network wait
    void setLanguage(next);
    // Quietly sync preference to backend in background
    mutation.mutate(next);
  }, [language, mutation, setLanguage]);

  return {
    language,
    isUpdating: false,
    toggleLanguage,
  };
}
