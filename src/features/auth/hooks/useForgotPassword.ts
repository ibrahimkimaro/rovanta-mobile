import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { mapApiError } from '@/lib/errors';
import { forgotPasswordRequest, resetPasswordRequest } from '../api/auth-api';
import { ForgotPasswordFormSchema, ResetPasswordFormSchema } from '../schemas/auth-schemas';

type ForgotStep = 'request' | 'reset';

export function useForgotPassword() {
  const [step, setStep] = useState<ForgotStep>('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const requestMutation = useMutation({
    mutationFn: async (targetEmail: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return forgotPasswordRequest(targetEmail.trim().toLowerCase(), controller.signal);
    },
    onSuccess: (res) => {
      setError(null);
      setInfo(res.message || 'Check your email for the 6-digit password reset code.');
      setStep('reset');
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setError(mapped.message);
      }
    },
  });

  const resetMutation = useMutation({
    mutationFn: async (input: { email: string; code: string; newPassword: string }) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return resetPasswordRequest(
        {
          email: input.email.trim().toLowerCase(),
          code: input.code.trim(),
          new_password: input.newPassword,
        },
        controller.signal
      );
    },
    onSuccess: () => {
      setError(null);
      router.replace('/(auth)/login');
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setError(mapped.message);
      }
    },
  });

  const handleRequestCode = useCallback(() => {
    setError(null);
    const parsed = ForgotPasswordFormSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Enter a valid email');
      return;
    }
    requestMutation.mutate(parsed.data.email);
  }, [email, requestMutation]);

  const handleResetPassword = useCallback(() => {
    setError(null);
    const parsed = ResetPasswordFormSchema.safeParse({
      email,
      code,
      newPassword,
      confirmPassword,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check your reset details');
      return;
    }
    resetMutation.mutate({
      email: parsed.data.email,
      code: parsed.data.code,
      newPassword: parsed.data.newPassword,
    });
  }, [email, code, newPassword, confirmPassword, resetMutation]);

  return {
    step,
    setStep,
    email,
    setEmail,
    code,
    setCode,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    error,
    info,
    isPending: requestMutation.isPending || resetMutation.isPending,
    handleRequestCode,
    handleResetPassword,
  };
}
