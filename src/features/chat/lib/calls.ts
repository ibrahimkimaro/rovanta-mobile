import { useEffect, useState } from 'react';
import type { Channel } from 'phoenix';
import { router } from 'expo-router';
import {
  dismissIncomingCallNotification,
  stopIncomingRingtone,
} from '@/lib/notifications-service';
import {
  clearIncomingCallState,
  getMobilePhoenixSocket,
} from './phoenix-socket';

export type MobileCallStatus = 'idle' | 'outgoing' | 'connecting' | 'active' | 'ended';

export interface MobileCallPeer {
  id: string;
  name: string;
  avatarUrl?: string | null;
}

export interface MobileCallState {
  status: MobileCallStatus;
  callId: string | null;
  media: 'audio' | 'video';
  peer: MobileCallPeer | null;
  micMuted: boolean;
  cameraOff: boolean;
  facing: 'front' | 'back';
  speakerOn: boolean;
  startedAt: number | null;
  error: string | null;
}

const DEVICE_ID = `mob-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

let callChannel: Channel | null = null;
let callState: MobileCallState = {
  status: 'idle',
  callId: null,
  media: 'audio',
  peer: null,
  micMuted: false,
  cameraOff: true,
  facing: 'front',
  speakerOn: true,
  startedAt: null,
  error: null,
};

const listeners = new Set<(s: MobileCallState) => void>();

function emit(): void {
  const snap = { ...callState };
  listeners.forEach((fn) => fn(snap));
}

function resetCall(reason?: string): void {
  stopIncomingRingtone();
  void dismissIncomingCallNotification();
  callChannel?.leave();
  callChannel = null;
  callState = {
    status: 'ended',
    callId: null,
    media: callState.media,
    peer: callState.peer,
    micMuted: false,
    cameraOff: true,
    facing: 'front',
    speakerOn: true,
    startedAt: null,
    error: reason ?? null,
  };
  emit();

  setTimeout(() => {
    callState = { ...callState, status: 'idle', peer: null, error: null };
    emit();
  }, 900);
}

function attachChannelHandlers(ch: Channel): void {
  ch.on('accepted', () => {
    callState = {
      ...callState,
      status: 'active',
      startedAt: callState.startedAt ?? Date.now(),
    };
    emit();
  });

  ch.on('peer_reconnecting', () => {
    callState = { ...callState, status: 'connecting' };
    emit();
  });

  ch.on('peer_rejoined', () => {
    callState = {
      ...callState,
      status: 'active',
      startedAt: callState.startedAt ?? Date.now(),
    };
    emit();
  });

  ch.on('ended', (raw: unknown) => {
    const reason =
      typeof raw === 'object' && raw !== null && 'reason' in raw
        ? String((raw as { reason?: unknown }).reason ?? '')
        : '';
    resetCall(reason ? `Call ended (${reason})` : 'Call ended');
  });
}

export function startMobileCall(opts: {
  toUserId: string;
  toName: string;
  toAvatar?: string | null;
  media: 'audio' | 'video';
  chatToken: string;
}): void {
  if (callState.status !== 'idle') return;
  const socket = getMobilePhoenixSocket(opts.chatToken);
  const callId = `call-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

  callState = {
    status: 'outgoing',
    callId,
    media: opts.media,
    peer: { id: opts.toUserId, name: opts.toName, avatarUrl: opts.toAvatar },
    micMuted: false,
    cameraOff: opts.media !== 'video',
    facing: 'front',
    speakerOn: opts.media === 'video',
    startedAt: null,
    error: null,
  };
  emit();

  const ch = socket.channel(`call:${callId}`, {
    to: opts.toUserId,
    media: opts.media,
    device: DEVICE_ID,
  });
  callChannel = ch;
  attachChannelHandlers(ch);

  ch.join().receive('error', (err: unknown) => {
    const reason =
      typeof err === 'object' && err !== null && 'reason' in err
        ? String((err as { reason?: unknown }).reason ?? 'Unable to connect call')
        : 'Unable to connect call';
    resetCall(reason);
  });

  router.push('/chat/call');
}

export function answerMobileCall(opts: {
  callId: string;
  caller: MobileCallPeer;
  media: 'audio' | 'video';
  chatToken: string;
}): void {
  stopIncomingRingtone();
  void dismissIncomingCallNotification();
  clearIncomingCallState();
  callChannel?.leave();
  callChannel = null;

  const socket = getMobilePhoenixSocket(opts.chatToken);

  callState = {
    status: 'connecting',
    callId: opts.callId,
    media: opts.media,
    peer: opts.caller,
    micMuted: false,
    cameraOff: opts.media !== 'video',
    facing: 'front',
    speakerOn: opts.media === 'video',
    startedAt: null,
    error: null,
  };
  emit();

  const ch = socket.channel(`call:${opts.callId}`, {
    device: DEVICE_ID,
  });
  callChannel = ch;
  attachChannelHandlers(ch);

  ch.join()
    .receive('ok', () => {
      callState = {
        ...callState,
        status: 'active',
        startedAt: Date.now(),
      };
      emit();
      ch.push('ready', {});
    })
    .receive('error', (err: unknown) => {
      const reason =
        typeof err === 'object' && err !== null && 'reason' in err
          ? String((err as { reason?: unknown }).reason ?? 'Call is no longer active')
          : 'Call is no longer active';
      resetCall(reason);
    });

  router.push('/chat/call');
}

export function toggleMobileMic(): void {
  const nextMuted = !callState.micMuted;
  callState = { ...callState, micMuted: nextMuted };
  callChannel?.push('media', { audio: !nextMuted, video: !callState.cameraOff });
  emit();
}

export function toggleMobileCamera(): void {
  const nextOff = !callState.cameraOff;
  callState = { ...callState, cameraOff: nextOff };
  callChannel?.push('media', { audio: !callState.micMuted, video: !nextOff });
  emit();
}

export function flipMobileCamera(): void {
  callState = { ...callState, facing: callState.facing === 'front' ? 'back' : 'front' };
  emit();
}

export function toggleMobileSpeaker(): void {
  callState = { ...callState, speakerOn: !callState.speakerOn };
  emit();
}

export function hangupMobileCall(): void {
  callChannel?.push('hangup', {});
  resetCall();
}

export function useMobileCall(): MobileCallState {
  const [snap, setSnap] = useState<MobileCallState>(callState);

  useEffect(() => {
    listeners.add(setSnap);
    setSnap(callState);
    return () => {
      listeners.delete(setSnap);
    };
  }, []);

  return snap;
}
