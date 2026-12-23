import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useBiometricAuth } from '@/features/auth/hooks/useBiometricAuth';
import { mapApiError } from '@/lib/errors';
import { useAuthStore } from '@/store/auth-store';
import {
  changePasswordRequest,
  updatePreferencesRequest,
  updateProfileRequest,
} from '../api/settings-api';
import {
  ChangePasswordFormSchema,
  NotificationPrefsSchema,
  ProfileFormSchema,
  type NotificationPrefs,
} from '../schemas/settings-schemas';

export type SettingsSectionTab = 'profile' | 'security' | 'preferences';

export function useAccountSettings() {
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const biometricEnabled = useAuthStore((s) => s.biometricEnabled);
  const setBiometricEnabled = useAuthStore((s) => s.setBiometricEnabled);
  const biometric = useBiometricAuth();

  const [section, setSection] = useState<SettingsSectionTab>('profile');

  // Profile fields
  const [fullName, setFullName] = useState(user?.full_name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [city, setCity] = useState(user?.city ?? '');
  const [residentialAddress, setResidentialAddress] = useState(user?.residential_address ?? '');
  const [emergencyContactName, setEmergencyContactName] = useState(
    user?.emergency_contact_name ?? ''
  );
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(
    user?.emergency_contact_phone ?? ''
  );
  const [businessName, setBusinessName] = useState(user?.business_name ?? '');
  const [tinNumber, setTinNumber] = useState(user?.tin_number ?? '');
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'sw'>(
    user?.preferred_language === 'sw' ? 'sw' : 'en'
  );

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Notification preferences
  const initialNotif = NotificationPrefsSchema.safeParse(user?.preferences ?? {});
  const [notifPrefs, setNotifPrefs] = useState<NotificationPrefs>(
    initialNotif.success
      ? initialNotif.data
      : { booking_updates: true, chat_alerts: true, marketing_offers: false }
  );

  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const profileMutation = useMutation({
    mutationFn: async () => {
      const parsed = ProfileFormSchema.safeParse({
        fullName,
        phone,
        city,
        residentialAddress,
        emergencyContactName,
        emergencyContactPhone,
        businessName,
        tinNumber,
        preferredLanguage,
      });
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? 'Check your profile details');
      }
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return updateProfileRequest(
        {
          full_name: parsed.data.fullName,
          phone: parsed.data.phone || null,
          city: parsed.data.city || null,
          residential_address: parsed.data.residentialAddress || null,
          emergency_contact_name: parsed.data.emergencyContactName || null,
          emergency_contact_phone: parsed.data.emergencyContactPhone || null,
          business_name: parsed.data.businessName || null,
          tin_number: parsed.data.tinNumber || null,
          preferred_language: parsed.data.preferredLanguage,
        },
        controller.signal
      );
    },
    onSuccess: async (updated) => {
      setStatusError(null);
      await updateUser(updated);
      setStatusSuccess('Profile saved successfully.');
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setStatusSuccess(null);
        setStatusError(mapped.message);
      }
    },
  });

  const passwordMutation = useMutation({
    mutationFn: async () => {
      const parsed = ChangePasswordFormSchema.safeParse({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? 'Check your password fields');
      }
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return changePasswordRequest(
        {
          current_password: parsed.data.currentPassword,
          new_password: parsed.data.newPassword,
        },
        controller.signal
      );
    },
    onSuccess: () => {
      setStatusError(null);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setStatusSuccess('Password updated successfully.');
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setStatusSuccess(null);
        setStatusError(mapped.message);
      }
    },
  });

  const prefsMutation = useMutation({
    mutationFn: async (nextPrefs: NotificationPrefs) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return updatePreferencesRequest(nextPrefs, controller.signal);
    },
    onSuccess: async (updated) => {
      await updateUser(updated);
      setStatusError(null);
      setStatusSuccess('Preferences updated.');
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setStatusError(mapped.message);
      }
    },
  });

  const toggleNotifPref = useCallback(
    (key: keyof NotificationPrefs) => {
      const next: NotificationPrefs = { ...notifPrefs, [key]: !notifPrefs[key] };
      setNotifPrefs(next);
      prefsMutation.mutate(next);
    },
    [notifPrefs, prefsMutation]
  );

  const toggleBiometric = useCallback(() => {
    setStatusError(null);
    setStatusSuccess(null);
    if (biometricEnabled) {
      void setBiometricEnabled(false);
      setStatusSuccess('Biometric quick unlock disabled.');
      return;
    }
    if (!biometric.isAvailable) {
      setStatusError(
        'No Face ID or Fingerprint is enrolled on this device. Set it up in phone settings first.'
      );
      return;
    }
    void biometric
      .authenticate(`Confirm ${biometric.label} to enable MyRydeLink quick unlock`)
      .then((res) => {
        if (res.success) {
          void setBiometricEnabled(true);
          setStatusSuccess(`${biometric.label} quick unlock enabled.`);
        } else {
          setStatusError(res.message ?? 'Biometric verification was not completed.');
        }
      });
  }, [biometric, biometricEnabled, setBiometricEnabled]);

  const handleSaveProfile = useCallback(() => {
    setStatusError(null);
    setStatusSuccess(null);
    profileMutation.mutate();
  }, [profileMutation]);

  const handleChangePassword = useCallback(() => {
    setStatusError(null);
    setStatusSuccess(null);
    passwordMutation.mutate();
  }, [passwordMutation]);

  return {
    user,
    section,
    setSection,
    fullName,
    setFullName,
    phone,
    setPhone,
    city,
    setCity,
    residentialAddress,
    setResidentialAddress,
    emergencyContactName,
    setEmergencyContactName,
    emergencyContactPhone,
    setEmergencyContactPhone,
    businessName,
    setBusinessName,
    tinNumber,
    setTinNumber,
    preferredLanguage,
    setPreferredLanguage,
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    notifPrefs,
    toggleNotifPref,
    biometricEnabled,
    toggleBiometric,
    statusError,
    statusSuccess,
    isSavingProfile: profileMutation.isPending,
    isSavingPassword: passwordMutation.isPending,
    handleSaveProfile,
    handleChangePassword,
  };
}
