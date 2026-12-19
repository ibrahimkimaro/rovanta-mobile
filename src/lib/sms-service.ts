import { Platform } from 'react-native';
import * as SMS from 'expo-sms';

export interface SmsSendResult {
  sent: boolean;
  message: string;
}

export async function sendSmsMessage(
  recipients: string[],
  body: string
): Promise<SmsSendResult> {
  if (Platform.OS === 'web') {
    return { sent: false, message: 'SMS is only available on mobile devices.' };
  }

  try {
    const available = await SMS.isAvailableAsync();
    if (!available) {
      return { sent: false, message: 'SMS is not available on this device.' };
    }

    const res = await SMS.sendSMSAsync(recipients, body);
    if (res.result === 'sent') {
      return { sent: true, message: 'SMS sent successfully.' };
    }
    if (res.result === 'cancelled') {
      return { sent: false, message: 'SMS cancelled.' };
    }
    return { sent: true, message: 'SMS composer opened.' };
  } catch {
    return { sent: false, message: 'Unable to open SMS composer.' };
  }
}
