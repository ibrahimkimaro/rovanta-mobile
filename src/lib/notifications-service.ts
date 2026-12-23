import { AppState, Platform, Vibration } from 'react-native';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';

const RINGTONE_ASSET = require('../../assets/sounds/ringtone.wav') as number;

export const CALL_CATEGORY_ID = 'ROVANTA_INCOMING_CALL';
export const CALL_ACTION_ANSWER = 'ANSWER_CALL';
export const CALL_ACTION_DECLINE = 'DECLINE_CALL';

const CHANNEL_MESSAGES = 'rovanta_messages';
const CHANNEL_CALLS = 'rovanta_calls';

let initialized = false;
let activeChatTopic: string | null = null;
let activeCallNotificationId: string | null = null;
let iosVibrateTimer: ReturnType<typeof setInterval> | null = null;
let ringtonePlayer: AudioPlayer | null = null;

export function setActiveChatTopic(topic: string | null): void {
  activeChatTopic = topic;
}

export function getActiveChatTopic(): string | null {
  return activeChatTopic;
}

export async function initializeNotifications(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  if (!initialized) {
    initialized = true;

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_MESSAGES, {
        name: 'Chat Messages',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 220, 140, 220],
        sound: 'default',
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      });

      await Notifications.setNotificationChannelAsync(CHANNEL_CALLS, {
        name: 'Incoming Calls',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 600, 900, 600, 900],
        sound: 'default',
        bypassDnd: true,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      });
    }

    await Notifications.setNotificationCategoryAsync(CALL_CATEGORY_ID, [
      {
        identifier: CALL_ACTION_ANSWER,
        buttonTitle: 'Answer',
        options: { opensAppToForeground: true },
      },
      {
        identifier: CALL_ACTION_DECLINE,
        buttonTitle: 'Decline',
        options: { isDestructive: true, opensAppToForeground: false },
      },
    ]);
  }

  if (!Device.isDevice) return false;

  const existing = await Notifications.getPermissionsAsync();
  if (existing.status === 'granted') return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.status === 'granted';
}

export function startIncomingRingtone(): void {
  stopIncomingRingtone();
  if (Platform.OS === 'android') {
    Vibration.vibrate([0, 650, 900], true);
  } else if (Platform.OS === 'ios') {
    Vibration.vibrate(500);
    iosVibrateTimer = setInterval(() => {
      Vibration.vibrate(500);
    }, 1500);
  }

  if (Platform.OS !== 'web') {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
    })
      .then(() => {
        const player = createAudioPlayer(RINGTONE_ASSET);
        player.loop = true;
        player.volume = 1.0;
        ringtonePlayer = player;
        player.play();
      })
      .catch(() => {
        // Vibration still active as fallback
      });
  }
}

export function stopIncomingRingtone(): void {
  if (iosVibrateTimer) {
    clearInterval(iosVibrateTimer);
    iosVibrateTimer = null;
  }
  if (ringtonePlayer) {
    try {
      ringtonePlayer.pause();
      ringtonePlayer.remove();
    } catch {
      // Already disposed
    }
    ringtonePlayer = null;
  }
  if (Platform.OS !== 'web') {
    Vibration.cancel();
  }
}

export async function notifyIncomingMessage(opts: {
  topic: string;
  senderName: string;
  senderId: string;
  senderAvatar?: string | null;
  body: string;
}): Promise<void> {
  if (Platform.OS === 'web') return;
  const isForeground = AppState.currentState === 'active';
  if (isForeground && activeChatTopic === opts.topic) return;

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: opts.senderName || 'New MyRydeLink Message',
        body: opts.body || 'Sent an attachment',
        sound: 'default',
        data: {
          kind: 'chat',
          topic: opts.topic,
          peerName: opts.senderName,
          peerId: opts.senderId,
          peerAvatar: opts.senderAvatar ?? '',
        },
        ...(Platform.OS === 'android' ? { channelId: CHANNEL_MESSAGES } : {}),
      },
      trigger: null,
    });
  } catch (err: unknown) {
    console.warn('[notifications] Failed to schedule message notification:', err);
  }
}

export async function notifyIncomingCall(opts: {
  callId: string;
  callerId: string;
  callerName: string;
  media: 'audio' | 'video';
}): Promise<void> {
  if (Platform.OS === 'web') return;
  await dismissIncomingCallNotification();

  try {
    activeCallNotificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Incoming ${opts.media === 'video' ? 'Video' : 'Voice'} Call`,
        body: `${opts.callerName} is calling you on MyRydeLink`,
        sound: 'default',
        categoryIdentifier: CALL_CATEGORY_ID,
        sticky: Platform.OS === 'android',
        priority: Notifications.AndroidNotificationPriority.MAX,
        data: {
          kind: 'incoming_call',
          callId: opts.callId,
          callerId: opts.callerId,
          callerName: opts.callerName,
          media: opts.media,
        },
        ...(Platform.OS === 'android' ? { channelId: CHANNEL_CALLS } : {}),
      },
      trigger: null,
    });
  } catch (err: unknown) {
    console.warn('[notifications] Failed to schedule call notification:', err);
  }
}

export async function dismissIncomingCallNotification(): Promise<void> {
  if (!activeCallNotificationId || Platform.OS === 'web') return;
  const id = activeCallNotificationId;
  activeCallNotificationId = null;
  try {
    await Notifications.dismissNotificationAsync(id);
  } catch {
    // Already dismissed by user or OS
  }
}
