import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { mapApiError } from '@/lib/errors';
import { useAuthStore } from '@/store/auth-store';
import { loginRequest } from '../api/auth-api';
import { isVerificationChallenge, LoginFormSchema } from '../schemas/auth-schemas';
import { useBiometricAuth } from './useBiometricAuth';

interface LoginFieldErrors {
  email?: string;
  password?: string;
}

export function useLogin() {
  const savedEmail = useAuthStore((s) => s.savedEmail);
  const accessToken = useAuthStore((s) => s.accessToken);
  const biometricEnabled = useAuthStore((s) => s.biometricEnabled);
  const setSession = useAuthStore((s) => s.setSession);
  const setPendingChallenge = useAuthStore((s) => s.setPendingChallenge);
  const unlockWithBiometric = useAuthStore((s) => s.unlockWithBiometric);

  const biometric = useBiometricAuth();

  const [email, setEmail] = useState(savedEmail ?? '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const mutation = useMutation({
    mutationFn: async (input: { email: string; password: string; rememberMe: boolean }) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return loginRequest(
        {
          email: input.email.trim().toLowerCase(),
          password: input.password,
          remember_me: input.rememberMe,
        },
        controller.signal
      );
    },
    onSuccess: async (result) => {
      setFormError(null);
      if (isVerificationChallenge(result)) {
        setPendingChallenge(result);
        router.push('/(auth)/verify-otp');
        return;
      }
      // Biometric unlock stays OFF by default until explicitly enabled by the user in Security Settings
      await setSession(result);
      router.replace('/(app)/home');
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setFormError(mapped.message);
      }
    },
  });

  const handleSubmit = useCallback(() => {
    setFormError(null);
    const parsed = LoginFormSchema.safeParse({ email, password, rememberMe });
    if (!parsed.success) {
      const nextErrors: LoginFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === 'email' && !nextErrors.email) nextErrors.email = issue.message;
        if (key === 'password' && !nextErrors.password) nextErrors.password = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }
    setFieldErrors({});
    mutation.mutate(parsed.data);
  }, [email, password, rememberMe, mutation]);

  const canQuickUnlock = Boolean(accessToken && biometricEnabled && biometric.isAvailable);

  const handleBiometricUnlock = useCallback(async () => {
    setFormError(null);
    const res = await biometric.authenticate('Unlock your MyRydeLink account');
    if (res.success) {
      unlockWithBiometric();
      router.replace('/(app)/home');
    } else {
      setFormError(res.message ?? 'Biometric verification failed. Sign in with your password.');
    }
  }, [biometric, unlockWithBiometric]);

  return {
    email,
    setEmail,
    password,
    setPassword,
    rememberMe,
    setRememberMe,
    fieldErrors,
    formError,
    isPending: mutation.isPending,
    canQuickUnlock,
    biometricLabel: biometric.label,
    handleSubmit,
    handleBiometricUnlock,
  };
}
