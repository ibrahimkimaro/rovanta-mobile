import { useCallback, useEffect, useRef, useState } from 'react';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import * as Contacts from 'expo-contacts';
import * as DocumentPicker from 'expo-document-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import type { Channel } from 'phoenix';
import { z } from 'zod';
import { mapApiError } from '@/lib/errors';
import { setActiveChatTopic } from '@/lib/notifications-service';
import { useAuthStore } from '@/store/auth-store';
import { uploadChatFileRequest } from '../api/chat-api';
import { getMobilePhoenixSocket } from '../lib/phoenix-socket';
import { ChatMessageSchema, type ChatMessage } from '../schemas/chat-schemas';

export interface PendingChatMedia {
  kind: 'image' | 'file';
  uri: string;
  filename: string;
  mimeType: string;
  width?: number;
  height?: number;
  size?: number;
}

export interface PendingVoiceNote {
  uri: string;
  durationSec: number;
}

const JoinPayloadSchema = z.object({
  messages: z.array(ChatMessageSchema).default([]),
});

const EditEventSchema = z.object({
  id: z.string().optional(),
  seq: z.number().optional(),
  text: z.string().optional(),
  edited_at: z.string().optional(),
});

const DeleteEventSchema = z.object({
  id: z.string().optional(),
  seq: z.number().optional(),
  deleted_at: z.string().optional(),
});

export function useChatThread(topic: string) {
  const user = useAuthStore((s) => s.user);
  const chatToken = useAuthStore((s) => s.chatToken);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<'connecting' | 'online' | 'offline'>('connecting');
  const [input, setInput] = useState('');
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [editingMsg, setEditingMsg] = useState<ChatMessage | null>(null);
  const [peerTyping, setPeerTyping] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Media preview-before-send
  const [pendingMedia, setPendingMedia] = useState<PendingChatMedia | null>(null);
  const [mediaCaption, setMediaCaption] = useState('');

  // Hold-to-record voice note + listen-before-send preview
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [pendingVoiceNote, setPendingVoiceNote] = useState<PendingVoiceNote | null>(null);

  const [error, setError] = useState<string | null>(null);

  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const channelRef = useRef<Channel | null>(null);
  const uploadAbortRef = useRef<AbortController | null>(null);
  const recordingStartRef = useRef<number>(0);
  const userId = user?.id ?? null;

  useEffect(() => {
    if (!isRecordingVoice) {
      setRecordingSeconds(0);
      return;
    }
    const id = setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [isRecordingVoice]);

  useEffect(() => {
    if (!topic) return;
    setActiveChatTopic(topic);
    return () => {
      setActiveChatTopic(null);
      uploadAbortRef.current?.abort();
    };
  }, [topic]);

  useEffect(() => {
    if (!topic || !chatToken || !userId) return;

    setStatus('connecting');
    const socket = getMobilePhoenixSocket(chatToken);
    const channel = socket.channel(topic, {});
    channelRef.current = channel;

    channel
      .join()
      .receive('ok', (raw: unknown) => {
        setStatus('online');
        const parsed = JoinPayloadSchema.safeParse(raw);
        if (parsed.success) {
          setMessages(parsed.data.messages);
          const lastSeq = parsed.data.messages[parsed.data.messages.length - 1]?.seq;
          if (lastSeq && topic.startsWith('direct:')) {
            channel.push('read_receipt', { up_to: lastSeq });
          }
        }
      })
      .receive('error', () => {
        setStatus('offline');
        setError('Could not connect to this chat room.');
      });

    channel.on('new_msg', (raw: unknown) => {
      const parsed = ChatMessageSchema.safeParse(raw);
      if (!parsed.success) return;
      const msg = parsed.data;
      setMessages((prev) =>
        prev.some((m) => m.id === msg.id || (m.seq && m.seq === msg.seq)) ? prev : [...prev, msg]
      );
      if (msg.seq && msg.author_id !== userId && topic.startsWith('direct:')) {
        channel.push('read_receipt', { up_to: msg.seq });
      }
    });

    channel.on('msg_edited', (raw: unknown) => {
      const parsed = EditEventSchema.safeParse(raw);
      if (!parsed.success) return;
      const ev = parsed.data;
      setMessages((prev) =>
        prev.map((m) =>
          (ev.seq && m.seq === ev.seq) ||
          (ev.id && (m.id === ev.id || String(m.seq) === String(ev.id)))
            ? { ...m, text: ev.text ?? m.text, edited_at: ev.edited_at ?? new Date().toISOString() }
            : m
        )
      );
    });

    channel.on('msg_deleted', (raw: unknown) => {
      const parsed = DeleteEventSchema.safeParse(raw);
      if (!parsed.success) return;
      const ev = parsed.data;
      setMessages((prev) =>
        prev.map((m) =>
          (ev.seq && m.seq === ev.seq) ||
          (ev.id && (m.id === ev.id || String(m.seq) === String(ev.id)))
            ? {
                ...m,
                text: '',
                attachment: null,
                deleted_at: ev.deleted_at ?? new Date().toISOString(),
              }
            : m
        )
      );
    });

    channel.on('user_typing', (raw: unknown) => {
      if (typeof raw === 'object' && raw !== null) {
        const uid = 'user_id' in raw ? (raw as { user_id?: unknown }).user_id : null;
        const typing = 'is_typing' in raw ? (raw as { is_typing?: unknown }).is_typing : false;
        if (uid !== userId) {
          setPeerTyping(typing === true);
        }
      }
    });

    return () => {
      channel.leave();
      channelRef.current = null;
    };
  }, [topic, chatToken, userId]);

  const pushTextMessage = useCallback(
    (text: string) => {
      const ch = channelRef.current;
      const trimmed = text.trim();
      if (!ch || !trimmed || !userId) return;

      const clientId = `mob-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const replyPayload = replyTo
        ? {
            id: replyTo.id,
            text: (replyTo.text || replyTo.attachment?.filename || 'Attachment').slice(0, 180),
            author_name: replyTo.author_name,
            author_id: replyTo.author_id,
          }
        : undefined;

      setReplyTo(null);
      ch.push('new_msg', { id: clientId, text: trimmed, reply_to: replyPayload })
        .receive('ok', (raw: unknown) => {
          const parsed = ChatMessageSchema.safeParse(raw);
          if (parsed.success) {
            const saved = parsed.data;
            setMessages((prev) => (prev.some((m) => m.id === saved.id) ? prev : [...prev, saved]));
          }
        })
        .receive('error', () => setError('Message failed to send.'));
    },
    [replyTo, userId]
  );

  const handleSend = useCallback(() => {
    const ch = channelRef.current;
    const trimmed = input.trim();
    if (!ch || !trimmed || !userId) return;
    setError(null);

    if (editingMsg) {
      const targetId = editingMsg.seq ?? editingMsg.id;
      ch.push('edit_msg', { id: targetId, text: trimmed })
        .receive('ok', () => {
          setEditingMsg(null);
          setInput('');
        })
        .receive('error', () => setError('Could not edit message.'));
      return;
    }

    setInput('');
    pushTextMessage(trimmed);
  }, [editingMsg, input, pushTextMessage, userId]);

  // 1. Gallery Photo -> Preview Modal (NO auto-send, preserves natural orientation)
  const pickPhotoForPreview = useCallback(async () => {
    if (uploading) return;
    setError(null);
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setError('Photo library permission is required.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.9,
      });
      if (res.canceled || !res.assets[0]) return;
      const asset = res.assets[0];
      setMediaCaption(input.trim());
      setPendingMedia({
        kind: 'image',
        uri: asset.uri,
        filename: asset.fileName || `photo_${Date.now()}.jpg`,
        mimeType: asset.mimeType || 'image/jpeg',
        width: asset.width,
        height: asset.height,
        size: asset.fileSize,
      });
    } catch {
      setError('Could not open photo library.');
    }
  }, [input, uploading]);

  // 2. Direct Camera Capture -> Preview Modal (NO auto-send)
  const capturePhotoForPreview = useCallback(async () => {
    if (uploading) return;
    setError(null);
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        setError('Camera permission is required to take photos.');
        return;
      }
      const res = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.9,
      });
      if (res.canceled || !res.assets[0]) return;
      const asset = res.assets[0];
      setMediaCaption(input.trim());
      setPendingMedia({
        kind: 'image',
        uri: asset.uri,
        filename: asset.fileName || `camera_${Date.now()}.jpg`,
        mimeType: asset.mimeType || 'image/jpeg',
        width: asset.width,
        height: asset.height,
        size: asset.fileSize,
      });
    } catch {
      setError('Could not open camera.');
    }
  }, [input, uploading]);

  // 3. Document / File Picker -> Preview Modal (NO auto-send)
  const pickDocumentForPreview = useCallback(async () => {
    if (uploading) return;
    setError(null);
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });
      if (picked.canceled || !picked.assets[0]) return;
      const asset = picked.assets[0];
      setMediaCaption(input.trim());
      setPendingMedia({
        kind: 'file',
        uri: asset.uri,
        filename: asset.name || `file_${Date.now()}`,
        mimeType: asset.mimeType || 'application/octet-stream',
        size: asset.size,
      });
    } catch {
      setError('Could not open file picker.');
    }
  }, [input, uploading]);

  const cancelPendingMedia = useCallback(() => {
    setPendingMedia(null);
    setMediaCaption('');
  }, []);

  const confirmSendPendingMedia = useCallback(async () => {
    const ch = channelRef.current;
    if (!ch || !pendingMedia || uploading) return;
    setUploading(true);
    setError(null);
    try {
      let uploadUri = pendingMedia.uri;
      let uploadMime = pendingMedia.mimeType;
      let uploadName = pendingMedia.filename;

      // Compress large images while preserving exact portrait/landscape aspect ratio
      if (pendingMedia.kind === 'image') {
        const actions: ImageManipulator.Action[] = [];
        const w = pendingMedia.width ?? 0;
        const h = pendingMedia.height ?? 0;
        if (w >= h && w > 1600) {
          actions.push({ resize: { width: 1600 } });
        } else if (h > w && h > 1600) {
          actions.push({ resize: { height: 1600 } });
        }
        const compressed = await ImageManipulator.manipulateAsync(pendingMedia.uri, actions, {
          compress: 0.78,
          format: ImageManipulator.SaveFormat.JPEG,
        });
        uploadUri = compressed.uri;
        uploadMime = 'image/jpeg';
        uploadName = uploadName.endsWith('.jpg') ? uploadName : `chat_${Date.now()}.jpg`;
      }

      uploadAbortRef.current?.abort();
      const controller = new AbortController();
      uploadAbortRef.current = controller;

      const uploaded = await uploadChatFileRequest(
        uploadUri,
        uploadMime,
        uploadName,
        controller.signal
      );

      const derivedName =
        uploaded.name ??
        decodeURIComponent(uploaded.url.split('/').pop()?.split('?')[0] ?? uploaded.filename);

      ch.push('new_msg', {
        id: `mob-att-${Date.now()}`,
        text: mediaCaption.trim(),
        attachment: {
          name: derivedName.slice(0, 64),
          filename: uploaded.filename.slice(0, 200),
          size: uploaded.size,
        },
      })
        .receive('ok', (raw: unknown) => {
          setPendingMedia(null);
          setMediaCaption('');
          setInput('');
          const parsed = ChatMessageSchema.safeParse(raw);
          if (parsed.success) {
            const saved = parsed.data;
            setMessages((prev) => (prev.some((m) => m.id === saved.id) ? prev : [...prev, saved]));
          }
        })
        .receive('error', () => setError('Could not send attachment.'));
    } catch (err: unknown) {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setError(mapped.message);
      }
    } finally {
      setUploading(false);
    }
  }, [mediaCaption, pendingMedia, uploading]);

  // 4. Share Contact from Phonebook
  const pickAndSendContact = useCallback(async () => {
    setError(null);
    try {
      const perm = await Contacts.requestPermissionsAsync();
      if (perm.status !== 'granted') {
        setError('Contacts permission is required to share a contact.');
        return;
      }
      const picked = await Contacts.presentContactPickerAsync();
      if (!picked) return;
      const name = picked.name || 'Contact';
      const phone = picked.phoneNumbers?.[0]?.number ?? '';
      const email = picked.emails?.[0]?.email ?? '';
      const details = [phone, email].filter(Boolean).join(' · ');
      pushTextMessage(`Contact Shared: ${name}${details ? `\n${details}` : ''}`);
    } catch {
      setError('Could not open contacts picker.');
    }
  }, [pushTextMessage]);

  // 5. Share Live GPS Location
  const sendCurrentLocation = useCallback(async () => {
    setError(null);
    setUploading(true);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        setError('Location permission is required to share your location.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const lat = pos.coords.latitude.toFixed(6);
      const lng = pos.coords.longitude.toFixed(6);
      let place = '';
      try {
        const rev = await Location.reverseGeocodeAsync(pos.coords);
        if (rev[0]) {
          place = [rev[0].street, rev[0].district, rev[0].city].filter(Boolean).join(', ');
        }
      } catch {
        // Optional reverse geocode
      }
      pushTextMessage(
        `Live Location${place ? `: ${place}` : ''}\nhttps://maps.google.com/?q=${lat},${lng}`
      );
    } catch {
      setError('Could not fetch current location.');
    } finally {
      setUploading(false);
    }
  }, [pushTextMessage]);

  // 6. Hold-to-Talk Voice Recording -> Listen Preview BEFORE Sending
  const startVoiceRecording = useCallback(async () => {
    if (uploading || isRecordingVoice) return;
    setError(null);
    setPendingVoiceNote(null);
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) {
        setError('Microphone permission is required for voice notes.');
        return;
      }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
      recordingStartRef.current = Date.now();
      setIsRecordingVoice(true);
    } catch {
      setError('Could not start voice recording.');
    }
  }, [audioRecorder, isRecordingVoice, uploading]);

  const stopVoiceRecordingForPreview = useCallback(async () => {
    if (!isRecordingVoice) return;
    setIsRecordingVoice(false);
    const elapsedSec = Math.max(1, Math.round((Date.now() - recordingStartRef.current) / 1000));
    try {
      await audioRecorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      const uri = audioRecorder.uri;
      if (uri) {
        setPendingVoiceNote({ uri, durationSec: elapsedSec });
      }
    } catch {
      setError('Could not save voice recording.');
    }
  }, [audioRecorder, isRecordingVoice]);

  const discardPendingVoiceNote = useCallback(() => {
    setPendingVoiceNote(null);
  }, []);

  const sendPendingVoiceNote = useCallback(async () => {
    const ch = channelRef.current;
    if (!ch || !pendingVoiceNote || uploading) return;
    setUploading(true);
    setError(null);
    try {
      uploadAbortRef.current?.abort();
      const controller = new AbortController();
      uploadAbortRef.current = controller;

      const uploaded = await uploadChatFileRequest(
        pendingVoiceNote.uri,
        'audio/mp4',
        `voice_${Date.now()}.m4a`,
        controller.signal
      );

      const derivedName =
        uploaded.name ??
        decodeURIComponent(uploaded.url.split('/').pop()?.split('?')[0] ?? uploaded.filename);

      ch.push('new_msg', {
        id: `mob-voice-${Date.now()}`,
        text: '',
        attachment: {
          name: derivedName.slice(0, 64),
          filename: uploaded.filename.slice(0, 200),
          size: uploaded.size,
        },
      })
        .receive('ok', (raw: unknown) => {
          setPendingVoiceNote(null);
          const parsed = ChatMessageSchema.safeParse(raw);
          if (parsed.success) {
            const saved = parsed.data;
            setMessages((prev) => (prev.some((m) => m.id === saved.id) ? prev : [...prev, saved]));
          }
        })
        .receive('error', () => setError('Could not send voice note.'));
    } catch (err: unknown) {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setError(mapped.message);
      }
    } finally {
      setUploading(false);
    }
  }, [pendingVoiceNote, uploading]);

  const handleDelete = useCallback((msg: ChatMessage) => {
    const ch = channelRef.current;
    if (!ch) return;
    ch.push('delete_msg', { id: msg.seq ?? msg.id }).receive('error', () =>
      setError('Could not delete message.')
    );
  }, []);

  const startEdit = useCallback((msg: ChatMessage) => {
    setReplyTo(null);
    setEditingMsg(msg);
    setInput(msg.text);
  }, []);

  const startReply = useCallback((msg: ChatMessage) => {
    setEditingMsg(null);
    setReplyTo(msg);
  }, []);

  return {
    userId,
    chatToken,
    messages,
    status,
    input,
    setInput,
    replyTo,
    setReplyTo,
    editingMsg,
    setEditingMsg,
    peerTyping,
    uploading,
    pendingMedia,
    mediaCaption,
    setMediaCaption,
    pickPhotoForPreview,
    capturePhotoForPreview,
    pickDocumentForPreview,
    cancelPendingMedia,
    confirmSendPendingMedia,
    pickAndSendContact,
    sendCurrentLocation,
    isRecordingVoice,
    recordingSeconds,
    pendingVoiceNote,
    startVoiceRecording,
    stopVoiceRecordingForPreview,
    discardPendingVoiceNote,
    sendPendingVoiceNote,
    error,
    handleSend,
    handleDelete,
    startEdit,
    startReply,
  };
}
