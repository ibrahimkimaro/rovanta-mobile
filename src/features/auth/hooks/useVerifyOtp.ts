import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { mapApiError } from '@/lib/errors';
import { useAuthStore } from '@/store/auth-store';
import { resendVerificationRequest, verifyAccountRequest } from '../api/auth-api';
import { VerifyOtpFormSchema } from '../schemas/auth-schemas';

export function useVerifyOtp() {
  const pendingChallenge = useAuthStore((s) => s.pendingChallenge);
  const setPendingChallenge = useAuthStore((s) => s.setPendingChallenge);
  const setSession = useAuthStore((s) => s.setSession);

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(30);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const verifyMutation = useMutation({
    mutationFn: async (otpCode: string) => {
      if (!pendingChallenge) {
        throw new Error('No pending verification session found.');
      }
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return verifyAccountRequest(
        {
          email: pendingChallenge.email,
          code: otpCode,
          remember_me: true,
        },
        controller.signal
      );
    },
    onSuccess: async (auth) => {
      setError(null);
      await setSession(auth);
      router.replace('/(app)/home');
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setError(mapped.message);
      }
    },
  });

  const resendMutation = useMutation({
    mutationFn: async () => {
      if (!pendingChallenge) {
        throw new Error('No pending verification session found.');
      }
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return resendVerificationRequest(pendingChallenge.email, controller.signal);
    },
    onSuccess: (challenge) => {
      setPendingChallenge(challenge);
      setError(null);
      setInfo('A fresh 6-digit verification code has been sent.');
      setCooldown(45);
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setError(mapped.message);
      }
    },
  });

  const handleCodeChange = useCallback((raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '').slice(0, 6);
    setCode(digitsOnly);
    setError(null);
  }, []);

  const handleVerify = useCallback(() => {
    setInfo(null);
    const parsed = VerifyOtpFormSchema.safeParse({ code });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Enter the 6-digit code');
      return;
    }
    setError(null);
    verifyMutation.mutate(parsed.data.code);
  }, [code, verifyMutation]);

  const handleResend = useCallback(() => {
    if (cooldown > 0 || resendMutation.isPending) return;
    setInfo(null);
    resendMutation.mutate();
  }, [cooldown, resendMutation]);

  return {
    pendingChallenge,
    code,
    handleCodeChange,
    error,
    info,
    cooldown,
    isVerifying: verifyMutation.isPending,
    isResending: resendMutation.isPending,
    handleVerify,
    handleResend,
  };
}
