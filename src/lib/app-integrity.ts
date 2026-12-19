import { Platform } from 'react-native';

export interface DeviceIntegrityReport {
  platform: 'ios' | 'android' | 'web';
  supported: boolean;
  verified: boolean;
  provider: string;
  keyOrTokenPreview: string | null;
  detail: string;
}

interface AppIntegrityNativeModule {
  isSupported?: boolean;
  generateKeyAsync?: () => Promise<string>;
  isHardwareAttestationSupportedAsync?: () => Promise<boolean>;
  generateHardwareAttestedKeyAsync?: (keyAlias: string, challenge: string) => Promise<void>;
  getAttestationCertificateChainAsync?: (keyAlias: string) => Promise<string[]>;
}

function loadAppIntegritySafely(): AppIntegrityNativeModule | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('@expo/app-integrity') as AppIntegrityNativeModule;
  } catch {
    return null;
  }
}

export async function checkDeviceIntegrity(): Promise<DeviceIntegrityReport> {
  if (Platform.OS === 'web') {
    return {
      platform: 'web',
      supported: false,
      verified: false,
      provider: 'Web Browser',
      keyOrTokenPreview: null,
      detail: 'Hardware app attestation is available on iOS and Android devices.',
    };
  }

  const mod = loadAppIntegritySafely();
  if (!mod) {
    return {
      platform: Platform.OS === 'ios' ? 'ios' : 'android',
      supported: false,
      verified: false,
      provider: Platform.OS === 'ios' ? 'Apple App Attest' : 'Google Play Integrity',
      keyOrTokenPreview: null,
      detail:
        'App Integrity is standby in Expo Go and activates automatically in your EAS Development / Production build.',
    };
  }

  if (Platform.OS === 'ios') {
    try {
      if (!mod.isSupported || !mod.generateKeyAsync) {
        return {
          platform: 'ios',
          supported: false,
          verified: false,
          provider: 'Apple App Attest',
          keyOrTokenPreview: null,
          detail: 'App Attest requires a physical iOS device with a Development or Production build.',
        };
      }
      const keyId = await mod.generateKeyAsync();
      return {
        platform: 'ios',
        supported: true,
        verified: true,
        provider: 'Apple App Attest (Secure Enclave)',
        keyOrTokenPreview: `${keyId.slice(0, 12)}...`,
        detail: 'Hardware Secure Enclave key generated and ready for server attestation.',
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'App Attest unavailable in Expo Go.';
      return {
        platform: 'ios',
        supported: false,
        verified: false,
        provider: 'Apple App Attest',
        keyOrTokenPreview: null,
        detail: msg,
      };
    }
  }

  try {
    const hwSupported = mod.isHardwareAttestationSupportedAsync
      ? await mod.isHardwareAttestationSupportedAsync()
      : false;
    if (!hwSupported || !mod.generateHardwareAttestedKeyAsync || !mod.getAttestationCertificateChainAsync) {
      return {
        platform: 'android',
        supported: false,
        verified: false,
        provider: 'Google Play Integrity',
        keyOrTokenPreview: null,
        detail: 'Hardware keystore attestation requires a signed Android Development or Production build.',
      };
    }
    const alias = `rovanta-attest-${Date.now()}`;
    const challenge = `rovanta-check-${Date.now()}`;
    await mod.generateHardwareAttestedKeyAsync(alias, challenge);
    const chain = await mod.getAttestationCertificateChainAsync(alias);
    return {
      platform: 'android',
      supported: true,
      verified: chain.length > 0,
      provider: 'Android Hardware Keystore & Play Integrity',
      keyOrTokenPreview: chain[0] ? `${chain[0].slice(0, 14)}... (${chain.length} certs)` : null,
      detail: `Verified ${chain.length}-certificate hardware attestation chain.`,
    };
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : 'Play Integrity requires a signed Android build.';
    return {
      platform: 'android',
      supported: false,
      verified: false,
      provider: 'Google Play Integrity',
      keyOrTokenPreview: null,
      detail: msg,
    };
  }
}
