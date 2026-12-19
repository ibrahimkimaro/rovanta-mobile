import { Platform } from 'react-native';
import * as Speech from 'expo-speech';

let voiceAlertsEnabled = true;

export function setVoiceAlertsEnabled(enabled: boolean): void {
  voiceAlertsEnabled = enabled;
  if (!enabled && Platform.OS !== 'web') {
    void Speech.stop();
  }
}

export function isVoiceAlertsEnabled(): boolean {
  return voiceAlertsEnabled;
}

export function speakAlert(text: string, language: 'en' | 'sw' = 'en'): void {
  if (!voiceAlertsEnabled || Platform.OS === 'web' || !text.trim()) return;
  try {
    void Speech.stop();
    Speech.speak(text, {
      language: language === 'sw' ? 'sw-TZ' : 'en-US',
      rate: 0.96,
      pitch: 1.0,
    });
  } catch {
    // Non-blocking audio announcement
  }
}

export function stopSpeaking(): void {
  if (Platform.OS === 'web') return;
  try {
    void Speech.stop();
  } catch {
    // Ignore
  }
}
