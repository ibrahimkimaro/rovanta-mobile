import { Channel, Socket } from 'phoenix';
import { Env } from '@/config/env';
import {
  dismissIncomingCallNotification,
  notifyIncomingCall,
  notifyIncomingMessage,
  startIncomingRingtone,
  stopIncomingRingtone,
} from '@/lib/notifications-service';
import { ChatMessageSchema, type ChatMessage } from '../schemas/chat-schemas';

export interface MobileInboxNotice extends ChatMessage {
  topic: string;
  group_name?: string;
  is_group: boolean;
}

export interface IncomingCallPayload {
  call_id: string;
  media: 'audio' | 'video';
  caller: {
    id: string;
    name: string;
    username: string;
  };
}

type NoticeListener = (ev: MobileInboxNotice) => void;
type OnlineListener = (ids: string[]) => void;
type IncomingCallListener = (ev: IncomingCallPayload | null) => void;

let sharedSocket: Socket | null = null;
let sharedToken: string | null = null;
let userChannel: Channel | null = null;
let activeUserId: string | null = null;
let onlineIds: string[] = [];
let currentIncomingCall: IncomingCallPayload | null = null;

const noticeListeners = new Set<NoticeListener>();
const onlineListeners = new Set<OnlineListener>();
const incomingCallListeners = new Set<IncomingCallListener>();

function emitIncomingCall(): void {
  incomingCallListeners.forEach((fn) => fn(currentIncomingCall));
}

export function resolveChatSocketUrl(): string {
  const base = Env.apiBaseUrl.replace(/^http:\/\//i, 'ws://').replace(/^https:\/\//i, 'wss://');
  return `${base}/socket`;
}

export function getMobilePhoenixSocket(chatToken: string): Socket {
  if (sharedSocket && sharedToken !== chatToken) {
    userChannel?.leave();
    userChannel = null;
    sharedSocket.disconnect();
    sharedSocket = null;
  }

  if (!sharedSocket) {
    sharedToken = chatToken;
    sharedSocket = new Socket(resolveChatSocketUrl(), {
      params: { token: chatToken },
      reconnectAfterMs: (tries: number) => [1000, 2000, 5000, 10000][tries - 1] ?? 10000,
    });
    sharedSocket.connect();
  }

  return sharedSocket;
}

export function ensureUserInboxSubscribed(userId: string, chatToken: string): void {
  const socket = getMobilePhoenixSocket(chatToken);
  if (userChannel && activeUserId === userId) return;

  userChannel?.leave();
  activeUserId = userId;
  const ch = socket.channel(`user:${userId}`, {});
  userChannel = ch;

  ch.join();

  ch.on('online', (payload: unknown) => {
    if (typeof payload === 'object' && payload !== null && 'ids' in payload) {
      const maybeIds = (payload as { ids?: unknown }).ids;
      if (Array.isArray(maybeIds)) {
        onlineIds = maybeIds.filter((x): x is string => typeof x === 'string');
        onlineListeners.forEach((fn) => fn(onlineIds));
      }
    }
  });

  const handleNotice = (payload: unknown, isGroup: boolean) => {
    const parsed = ChatMessageSchema.safeParse(payload);
    if (!parsed.success || !parsed.data.topic) return;
    const groupName =
      typeof payload === 'object' && payload !== null && 'group_name' in payload
        ? typeof (payload as { group_name?: unknown }).group_name === 'string'
          ? (payload as { group_name?: string }).group_name
          : undefined
        : undefined;

    const event: MobileInboxNotice = {
      ...parsed.data,
      topic: parsed.data.topic,
      group_name: groupName,
      is_group: isGroup,
    };
    noticeListeners.forEach((fn) => fn(event));

    if (event.author_id !== activeUserId) {
      const avatarRaw =
        typeof payload === 'object' && payload !== null && 'avatar' in payload
          ? (payload as { avatar?: unknown }).avatar
          : null;
      void notifyIncomingMessage({
        topic: event.topic,
        senderName: event.is_group
          ? `${event.group_name ?? 'Group'} · ${event.author_name}`
          : event.author_name,
        senderId: event.author_id,
        senderAvatar: typeof avatarRaw === 'string' ? avatarRaw : null,
        body: event.text || event.attachment?.filename || 'Sent an attachment',
      });
    }
  };

  ch.on('notice', (payload: unknown) => handleNotice(payload, false));
  ch.on('group_notice', (payload: unknown) => handleNotice(payload, true));

  ch.on('incoming_call', (payload: unknown) => {
    if (typeof payload !== 'object' || payload === null) return;
    const raw = payload as {
      call_id?: unknown;
      media?: unknown;
      caller?: { id?: unknown; name?: unknown; username?: unknown };
      from?: { id?: unknown; name?: unknown; username?: unknown };
    };
    if (typeof raw.call_id !== 'string') return;
    const peer = raw.caller ?? raw.from;
    const callerName =
      typeof peer?.name === 'string'
        ? peer.name
        : typeof peer?.username === 'string'
          ? peer.username
          : 'Incoming Caller';
    const media = raw.media === 'video' ? 'video' : 'audio';

    currentIncomingCall = {
      call_id: raw.call_id,
      media,
      caller: {
        id: typeof peer?.id === 'string' ? peer.id : '',
        name: callerName,
        username: typeof peer?.username === 'string' ? peer.username : '',
      },
    };
    startIncomingRingtone();
    void notifyIncomingCall({
      callId: raw.call_id,
      callerId: currentIncomingCall.caller.id,
      callerName,
      media,
    });
    emitIncomingCall();
  });

  const clearIfMatch = (payload: unknown) => {
    if (typeof payload === 'object' && payload !== null && 'call_id' in payload) {
      const cid = (payload as { call_id?: unknown }).call_id;
      if (currentIncomingCall && currentIncomingCall.call_id === cid) {
        stopIncomingRingtone();
        void dismissIncomingCallNotification();
        currentIncomingCall = null;
        emitIncomingCall();
      }
    }
  };

  ch.on('call_handled', clearIfMatch);
  ch.on('call_ended', clearIfMatch);
}

export function clearIncomingCallState(): void {
  stopIncomingRingtone();
  void dismissIncomingCallNotification();
  currentIncomingCall = null;
  emitIncomingCall();
}

export function declineIncomingCallOnSocket(callId: string): void {
  stopIncomingRingtone();
  void dismissIncomingCallNotification();
  if (userChannel) {
    userChannel.push('decline_call', { call_id: callId, reason: 'declined' });
  }
  clearIncomingCallState();
}

export function reconnectChatSocketIfNeeded(): void {
  if (sharedSocket && !sharedSocket.isConnected()) {
    sharedSocket.connect();
  }
}

export function onMobileInboxNotice(cb: NoticeListener): () => void {
  noticeListeners.add(cb);
  return () => {
    noticeListeners.delete(cb);
  };
}

export function onOnlineIdsChange(cb: OnlineListener): () => void {
  onlineListeners.add(cb);
  cb(onlineIds);
  return () => {
    onlineListeners.delete(cb);
  };
}

export function onIncomingCallChange(cb: IncomingCallListener): () => void {
  incomingCallListeners.add(cb);
  cb(currentIncomingCall);
  return () => {
    incomingCallListeners.delete(cb);
  };
}

export function disconnectChatSocket(): void {
  userChannel?.leave();
  userChannel = null;
  sharedSocket?.disconnect();
  sharedSocket = null;
  sharedToken = null;
  activeUserId = null;
  onlineIds = [];
  currentIncomingCall = null;
  emitIncomingCall();
}
