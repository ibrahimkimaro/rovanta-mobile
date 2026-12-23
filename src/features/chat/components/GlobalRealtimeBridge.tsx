import React, { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import {
  CALL_ACTION_ANSWER,
  CALL_ACTION_DECLINE,
  initializeNotifications,
} from '@/lib/notifications-service';
import { useAuthStore } from '@/store/auth-store';
import { answerMobileCall } from '../lib/calls';
import {
  declineIncomingCallOnSocket,
  ensureUserInboxSubscribed,
  reconnectChatSocketIfNeeded,
} from '../lib/phoenix-socket';
import { IncomingCallOverlay } from './IncomingCallOverlay';

export function GlobalRealtimeBridge(): React.ReactElement | null {
  const user = useAuthStore((s) => s.user);
  const chatToken = useAuthStore((s) => s.chatToken);

  // Initialize OS notifications and keep Phoenix user:<id> channel alive globally
  useEffect(() => {
    if (!user?.id || !chatToken) return;
    void initializeNotifications();
    ensureUserInboxSubscribed(user.id, chatToken);

    const appSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        reconnectChatSocketIfNeeded();
        ensureUserInboxSubscribed(user.id, chatToken);
      }
    });

    return () => {
      appSub.remove();
    };
  }, [user?.id, chatToken]);

  // Handle tapping OS notifications (messages & incoming calls) from outside the app
  useEffect(() => {
    if (Platform.OS === 'web' || !chatToken) return;

    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const actionId = response.actionIdentifier;
      const data = response.notification.request.content.data as Record<string, unknown>;
      const kind = typeof data.kind === 'string' ? data.kind : '';

      if (kind === 'chat') {
        const topic = typeof data.topic === 'string' ? data.topic : '';
        if (!topic) return;
        router.push({
          pathname: '/chat/thread',
          params: {
            topic,
            peerName: typeof data.peerName === 'string' ? data.peerName : 'Chat',
            peerAvatar: typeof data.peerAvatar === 'string' ? data.peerAvatar : '',
            peerId: typeof data.peerId === 'string' ? data.peerId : '',
          },
        });
        return;
      }

      if (kind === 'incoming_call') {
        const callId = typeof data.callId === 'string' ? data.callId : '';
        const callerId = typeof data.callerId === 'string' ? data.callerId : '';
        const callerName =
          typeof data.callerName === 'string' ? data.callerName : 'MyRydeLink Caller';
        const media = data.media === 'video' ? 'video' : 'audio';
        if (!callId) return;

        if (actionId === CALL_ACTION_DECLINE) {
          declineIncomingCallOnSocket(callId);
          return;
        }

        if (
          actionId === CALL_ACTION_ANSWER ||
          actionId === Notifications.DEFAULT_ACTION_IDENTIFIER
        ) {
          answerMobileCall({
            callId,
            caller: { id: callerId, name: callerName },
            media,
            chatToken,
          });
        }
      }
    });

    return () => {
      sub.remove();
    };
  }, [chatToken]);

  if (!user?.id || !chatToken) return null;

  return <IncomingCallOverlay />;
}
