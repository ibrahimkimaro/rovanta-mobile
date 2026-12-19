import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { mapApiError } from '@/lib/errors';
import { useAuthStore } from '@/store/auth-store';
import { registerRequest } from '../api/auth-api';
import {
  isVerificationChallenge,
  RegisterFormSchema,
  type AccountRole,
} from '../schemas/auth-schemas';

interface RegisterFieldErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  city?: string;
}

export function useRegister() {
  const setSession = useAuthStore((s) => s.setSession);
  const setPendingChallenge = useAuthStore((s) => s.setPendingChallenge);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [accountType, setAccountType] = useState<AccountRole>('individual');
  const [city, setCity] = useState('Dar es Salaam');
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const mutation = useMutation({
    mutationFn: async (input: {
      fullName: string;
      email: string;
      phone: string;
      password: string;
      accountType: AccountRole;
      city: string;
    }) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return registerRequest(
        {
          full_name: input.fullName.trim(),
          email: input.email.trim().toLowerCase(),
          phone: input.phone.trim(),
          password: input.password,
          verification_channel: 'email',
          account_type: input.accountType,
          city: input.city.trim(),
          preferred_language: 'en',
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
    const parsed = RegisterFormSchema.safeParse({
      fullName,
      email,
      phone,
      password,
      accountType,
      city,
    });
    if (!parsed.success) {
      const nextErrors: RegisterFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === 'fullName' && !nextErrors.fullName) nextErrors.fullName = issue.message;
        if (key === 'email' && !nextErrors.email) nextErrors.email = issue.message;
        if (key === 'phone' && !nextErrors.phone) nextErrors.phone = issue.message;
        if (key === 'password' && !nextErrors.password) nextErrors.password = issue.message;
        if (key === 'city' && !nextErrors.city) nextErrors.city = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }
    setFieldErrors({});
    mutation.mutate(parsed.data);
  }, [fullName, email, phone, password, accountType, city, mutation]);

  return {
    fullName,
    setFullName,
    email,
    setEmail,
    phone,
    setPhone,
    password,
    setPassword,
    accountType,
    setAccountType,
    city,
    setCity,
    fieldErrors,
    formError,
    isPending: mutation.isPending,
    handleSubmit,
  };
}
