import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

interface BiometricStatus {
  isAvailable: boolean;
  label: string;
}

export interface BiometricAuthResult {
  success: boolean;
  errorCode?: string;
  message?: string;
}

function mapBiometricError(errorCode?: string): string {
  switch (errorCode) {
    case 'user_cancel':
    case 'system_cancel':
    case 'app_cancel':
      return 'Biometric verification was cancelled.';
    case 'not_enrolled':
      return 'No Face ID or Fingerprint is enrolled on this device.';
    case 'lockout':
      return 'Too many failed attempts. Unlock your phone once and try again.';
    case 'missing_usage_description':
      return 'Face ID permission is required in the app build (use a development build or Fingerprint).';
    case 'not_available':
      return 'Biometric authentication is not available on this device.';
    default:
      return 'Biometric verification failed. Please try again.';
  }
}

export function useBiometricAuth() {
  const [status, setStatus] = useState<BiometricStatus>({
    isAvailable: false,
    label: 'Biometrics',
  });

  useEffect(() => {
    let active = true;
    async function inspect(): Promise<void> {
      if (Platform.OS === 'web') return;
      try {
        const [hasHardware, isEnrolled, types] = await Promise.all([
          LocalAuthentication.hasHardwareAsync(),
          LocalAuthentication.isEnrolledAsync(),
          LocalAuthentication.supportedAuthenticationTypesAsync(),
        ]);
        if (!active) return;

        const hasFace = types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION);
        const label = hasFace ? 'Face ID' : 'Fingerprint';
        setStatus({
          isAvailable: hasHardware && isEnrolled,
          label,
        });
      } catch (err: unknown) {
        console.warn('[biometric] Hardware inspection failed:', err);
      }
    }
    void inspect();
    return () => {
      active = false;
    };
  }, []);

  const authenticate = useCallback(async (promptMessage: string): Promise<BiometricAuthResult> => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage,
        cancelLabel: 'Cancel',
        disableDeviceFallback: true,
        biometricsSecurityLevel: 'weak',
      });
      if (result.success) {
        return { success: true };
      }
      return {
        success: false,
        errorCode: result.error,
        message: mapBiometricError(result.error),
      };
    } catch (err: unknown) {
      console.warn('[biometric] Authentication failed:', err);
      return {
        success: false,
        errorCode: 'unknown',
        message: 'Could not open biometric prompt on this device.',
      };
    }
  }, []);

  return {
    isAvailable: status.isAvailable,
    label: status.label,
    authenticate,
  };
}
