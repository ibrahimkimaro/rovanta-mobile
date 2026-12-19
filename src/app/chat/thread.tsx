import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as Clipboard from 'expo-clipboard';
import { Image, type ImageLoadEventData } from 'expo-image';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { Env } from '@/config/env';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import {
  ChatAttachSheet,
  ChatMediaPreviewModal,
  VoicePreviewBar,
} from '@/features/chat/components/ChatMediaModals';
import { SwipeableMessageRow } from '@/features/chat/components/SwipeableMessageRow';
import { useChatThread } from '@/features/chat/hooks/useChatThread';
import { startMobileCall } from '@/features/chat/lib/calls';
import type { ChatAttachment, ChatMessage } from '@/features/chat/schemas/chat-schemas';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { resolveMediaUrl } from '@/lib/format';

function resolveChatAttachmentUrl(att: ChatAttachment): string | null {
  if (att.url) return resolveMediaUrl(att.url);
  if (att.name) return `${Env.apiBaseUrl}/uploads/chat/${encodeURIComponent(att.name)}`;
  return null;
}

function isImageAttachment(att: ChatAttachment): boolean {
  const mime = (att.content_type || att.mime || '').toLowerCase();
  if (mime.startsWith('image/')) return true;
  if (att.kind === 'image') return true;
  return /\.(jpe?g|png|webp|gif|heic)$/i.test(att.filename || att.name || '');
}

function isAudioAttachment(att: ChatAttachment): boolean {
  const mime = (att.content_type || att.mime || '').toLowerCase();
  if (mime.startsWith('audio/')) return true;
  if (att.kind === 'audio') return true;
  return /\.(m4a|mp3|wav|ogg|aac|webm)$/i.test(att.filename || att.name || '');
}

function parseCallLog(text: string): { missed: boolean; media: string; meta: string } | null {
  const match = text.trim().match(/^\[\[CALL_LOG:(completed|missed):(audio|video):([^\]]*)\]\]$/);
  if (!match) return null;
  return { missed: match[1] === 'missed', media: match[2], meta: match[3] || '' };
}

async function openOrDownloadFile(url: string): Promise<void> {
  try {
    await WebBrowser.openBrowserAsync(url);
  } catch {
    await Linking.openURL(url);
  }
}

function AudioBubble({ uri, color }: { uri: string; color: string }): React.ReactElement {
  const player = useAudioPlayer(uri);
  const status = useAudioPlayerStatus(player);

  const togglePlay = (): void => {
    if (status.playing) {
      player.pause();
    } else {
      if (status.didJustFinish) {
        void player.seekTo(0);
      }
      player.play();
    }
  };

  const sec = Math.round(status.currentTime || status.duration || 0);
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');

  return (
    <Pressable onPress={togglePlay} style={styles.audioRow} accessibilityLabel="Play voice note">
      <Ionicons name={status.playing ? 'pause-circle' : 'play-circle'} size={28} color={color} />
      <Text style={[styles.fileName, { color }]}>Voice note · {mm}:{ss}</Text>
    </Pressable>
  );
}

// Preserves natural portrait / square / landscape aspect ratio (no forced landscape crop!)
function ChatImageBubble({
  uri,
  onPress,
}: {
  uri: string;
  onPress: () => void;
}): React.ReactElement {
  const [ratio, setRatio] = useState<number>(1);

  const handleLoad = useCallback((e: ImageLoadEventData) => {
    const w = e.source.width;
    const h = e.source.height;
    if (w > 0 && h > 0) {
      setRatio(Math.max(0.58, Math.min(1.85, w / h)));
    }
  }, []);

  return (
    <Pressable onPress={onPress} style={styles.imgWrap}>
      <Image
        source={{ uri }}
        onLoad={handleLoad}
        style={[styles.chatImg, { aspectRatio: ratio }]}
        contentFit="contain"
        cachePolicy="disk"
      />
    </Pressable>
  );
}

interface ChatMessageRowProps {
  item: ChatMessage;
  mine: boolean;
  colors: ReturnType<typeof useRovantaTheme>['colors'];
  onReply: (msg: ChatMessage) => void;
  onLongPress: (msg: ChatMessage) => void;
  onPreviewImage: (uri: string) => void;
}

const ChatMessageRow = React.memo(function ChatMessageRow({
  item,
  mine,
  colors,
  onReply,
  onLongPress,
  onPreviewImage,
}: ChatMessageRowProps): React.ReactElement {
  const isDeleted = Boolean(item.deleted_at);
  const callLog = !isDeleted && item.text ? parseCallLog(item.text) : null;
  const attUrl = !isDeleted && item.attachment ? resolveChatAttachmentUrl(item.attachment) : null;
  const attIsImg = Boolean(item.attachment && isImageAttachment(item.attachment) && attUrl);
  const attIsAudio = Boolean(item.attachment && isAudioAttachment(item.attachment) && attUrl);

  const handleSwipeReply = useCallback(() => {
    onReply(item);
  }, [item, onReply]);

  const handleLongPress = useCallback(() => {
    if (!isDeleted) onLongPress(item);
  }, [isDeleted, item, onLongPress]);

  return (
    <SwipeableMessageRow disabled={isDeleted} onSwipeReply={handleSwipeReply}>
      <View style={[styles.msgRow, mine ? styles.msgMine : styles.msgTheirs]}>
        <Pressable
          onLongPress={handleLongPress}
          style={[
            styles.bubble,
            isDeleted
              ? { backgroundColor: colors.bgInput, borderColor: colors.border, borderWidth: 1 }
              : mine
                ? { backgroundColor: colors.accent }
                : { backgroundColor: colors.bgCard, borderColor: colors.border, borderWidth: 1 },
          ]}
        >
          {isDeleted ? (
            <Text style={[styles.deletedText, { color: colors.textMuted }]}>
              This message was deleted
            </Text>
          ) : (
            <>
              {item.reply_to ? (
                <View style={styles.replyQuote}>
                  <Text
                    style={[
                      styles.replyAuthor,
                      { color: mine ? colors.accentOnPrimary : colors.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {item.reply_to.author_name}
                  </Text>
                  <Text
                    style={[
                      styles.replyBody,
                      { color: mine ? colors.accentOnPrimary : colors.textSecondary },
                    ]}
                    numberOfLines={1}
                  >
                    {item.reply_to.text}
                  </Text>
                </View>
              ) : null}

              {attIsImg && attUrl ? (
                <ChatImageBubble uri={attUrl} onPress={() => onPreviewImage(attUrl)} />
              ) : attIsAudio && attUrl ? (
                <AudioBubble
                  uri={attUrl}
                  color={mine ? colors.accentOnPrimary : colors.textPrimary}
                />
              ) : item.attachment && attUrl ? (
                <Pressable
                  onPress={() => void openOrDownloadFile(attUrl)}
                  style={styles.fileChip}
                  accessibilityLabel="Download file"
                >
                  <Ionicons
                    name="document-text-outline"
                    size={18}
                    color={mine ? colors.accentOnPrimary : colors.textPrimary}
                  />
                  <Text
                    style={[
                      styles.fileName,
                      { color: mine ? colors.accentOnPrimary : colors.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {item.attachment.filename}
                  </Text>
                  <Ionicons
                    name="download-outline"
                    size={17}
                    color={mine ? colors.accentOnPrimary : colors.textPrimary}
                  />
                </Pressable>
              ) : null}

              {callLog ? (
                <View style={styles.callLogRow}>
                  <Ionicons
                    name={
                      callLog.missed
                        ? 'call-outline'
                        : callLog.media === 'video'
                          ? 'videocam'
                          : 'call'
                    }
                    size={17}
                    color={callLog.missed ? colors.danger : colors.success}
                  />
                  <Text
                    style={[
                      styles.msgText,
                      {
                        color: callLog.missed
                          ? colors.danger
                          : mine
                            ? colors.accentOnPrimary
                            : colors.textPrimary,
                      },
                    ]}
                  >
                    {callLog.missed ? 'Missed' : 'Completed'}{' '}
                    {callLog.media === 'video' ? 'video' : 'voice'} call
                    {callLog.meta && !callLog.missed ? ` · ${callLog.meta}` : ''}
                  </Text>
                </View>
              ) : item.text ? (
                <Text
                  style={[
                    styles.msgText,
                    { color: mine ? colors.accentOnPrimary : colors.textPrimary },
                  ]}
                >
                  {item.text}
                </Text>
              ) : null}

              {item.edited_at ? (
                <Text
                  style={[
                    styles.editedTag,
                    { color: mine ? colors.accentOnPrimary : colors.textMuted },
                  ]}
                >
                  (edited)
                </Text>
              ) : null}
            </>
          )}
        </Pressable>
      </View>
    </SwipeableMessageRow>
  );
});

export default function ChatThreadScreen(): React.ReactElement {
  const params = useLocalSearchParams<{
    topic?: string;
    peerName?: string;
    peerAvatar?: string;
    peerId?: string;
  }>();

  const topic = typeof params.topic === 'string' ? params.topic : '';
  const peerName = typeof params.peerName === 'string' ? params.peerName : 'Chat';
  const peerAvatar = typeof params.peerAvatar === 'string' ? params.peerAvatar : null;
  const peerId = typeof params.peerId === 'string' ? params.peerId : '';

  const { colors } = useRovantaTheme();
  const chat = useChatThread(topic);
  const [selectedMsg, setSelectedMsg] = useState<ChatMessage | null>(null);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [attachSheetOpen, setAttachSheetOpen] = useState(false);

  const invertedMessages = useMemo(() => [...chat.messages].reverse(), [chat.messages]);
  const canCall = Boolean(peerId && chat.chatToken && topic.startsWith('direct:'));

  const handlePlaceCall = (media: 'audio' | 'video'): void => {
    if (!canCall || !chat.chatToken) return;
    startMobileCall({
      toUserId: peerId,
      toName: peerName,
      toAvatar: peerAvatar,
      media,
      chatToken: chat.chatToken,
    });
  };

  const keyExtractor = useCallback((item: ChatMessage) => item.id, []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<ChatMessage>) => (
      <ChatMessageRow
        item={item}
        mine={item.author_id === chat.userId}
        colors={colors}
        onReply={chat.startReply}
        onLongPress={setSelectedMsg}
        onPreviewImage={setPreviewUri}
      />
    ),
    [chat.startReply, chat.userId, colors]
  );

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bgPrimary }]} edges={['top', 'bottom']}>
      {/* Thread Header */}
      <View style={[styles.header, { borderBottomColor: colors.borderSubtle }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          style={[styles.iconBtn, { backgroundColor: colors.bgElevated, borderColor: colors.border }]}
        >
          <Ionicons name="arrow-back" size={19} color={colors.textPrimary} />
        </Pressable>

        <UserAvatar avatarUrl={peerAvatar} fullName={peerName} size={38} />

        <View style={styles.headerText}>
          <Text style={[styles.peerName, { color: colors.textPrimary }]} numberOfLines={1}>
            {peerName}
          </Text>
          <Text style={[styles.statusText, { color: colors.textSecondary }]}>
            {chat.peerTyping
              ? 'typing...'
              : chat.status === 'online'
                ? 'Connected'
                : chat.status === 'connecting'
                  ? 'Connecting...'
                  : 'Offline'}
          </Text>
        </View>

        {canCall ? (
          <View style={styles.callBtns}>
            <Pressable
              onPress={() => handlePlaceCall('audio')}
              style={[styles.iconBtn, { backgroundColor: colors.bgElevated, borderColor: colors.border }]}
              accessibilityLabel="Voice call"
            >
              <Ionicons name="call-outline" size={18} color={colors.textPrimary} />
            </Pressable>
            <Pressable
              onPress={() => handlePlaceCall('video')}
              style={[styles.iconBtn, { backgroundColor: colors.bgElevated, borderColor: colors.border }]}
              accessibilityLabel="Video call"
            >
              <Ionicons name="videocam-outline" size={18} color={colors.textPrimary} />
            </Pressable>
          </View>
        ) : null}
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 4 : 0}
      >
        <FlatList
          data={invertedMessages}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          inverted
          contentContainerStyle={styles.messagesContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          initialNumToRender={20}
          maxToRenderPerBatch={15}
          windowSize={9}
          removeClippedSubviews={Platform.OS === 'android'}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                Swipe right on any message to reply · Hold mic to record voice notes
              </Text>
            </View>
          }
        />

        {chat.error ? (
          <View style={[styles.banner, { backgroundColor: colors.dangerMuted }]}>
            <Text style={[styles.bannerText, { color: colors.dangerText }]}>{chat.error}</Text>
          </View>
        ) : null}

        {chat.editingMsg ? (
          <View style={[styles.banner, { backgroundColor: colors.warningMuted }]}>
            <Text style={[styles.bannerText, { color: colors.warning }]} numberOfLines={1}>
              Editing: {chat.editingMsg.text}
            </Text>
            <Pressable
              onPress={() => {
                chat.setEditingMsg(null);
                chat.setInput('');
              }}
            >
              <Ionicons name="close" size={18} color={colors.warning} />
            </Pressable>
          </View>
        ) : chat.replyTo ? (
          <View style={[styles.banner, { backgroundColor: colors.bgElevated }]}>
            <Text style={[styles.bannerText, { color: colors.textSecondary }]} numberOfLines={1}>
              Replying to {chat.replyTo.author_name}:{' '}
              {chat.replyTo.text || chat.replyTo.attachment?.filename || 'Attachment'}
            </Text>
            <Pressable onPress={() => chat.setReplyTo(null)}>
              <Ionicons name="close" size={18} color={colors.textSecondary} />
            </Pressable>
          </View>
        ) : null}

        {/* Active Hold-to-Talk Recording Indicator */}
        {chat.isRecordingVoice ? (
          <View style={[styles.banner, { backgroundColor: colors.dangerMuted }]}>
            <View style={styles.recCluster}>
              <View style={[styles.recDot, { backgroundColor: colors.danger }]} />
              <Text style={[styles.bannerText, { color: colors.dangerText }]}>
                Recording... release to preview ·{' '}
                {String(Math.floor(chat.recordingSeconds / 60)).padStart(2, '0')}:
                {String(chat.recordingSeconds % 60).padStart(2, '0')}
              </Text>
            </View>
          </View>
        ) : null}

        {/* Listen-Before-Sending Voice Note Preview Bar */}
        {chat.pendingVoiceNote ? (
          <VoicePreviewBar
            voiceNote={chat.pendingVoiceNote}
            uploading={chat.uploading}
            onDiscard={chat.discardPendingVoiceNote}
            onSend={() => void chat.sendPendingVoiceNote()}
          />
        ) : (
          /* WhatsApp-Style Composer: + Menu | Input + Camera | Send or Hold-to-Talk Mic */
          <View style={[styles.composer, { borderTopColor: colors.borderSubtle }]}>
            <Pressable
              onPress={() => setAttachSheetOpen(true)}
              disabled={chat.uploading || chat.isRecordingVoice}
              style={[styles.circleIconBtn, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
              accessibilityLabel="Share photo, file, contact or location"
            >
              {chat.uploading ? (
                <ActivityIndicator size="small" color={colors.accent} />
              ) : (
                <Ionicons name="add" size={23} color={colors.textPrimary} />
              )}
            </Pressable>

            <View
              style={[
                styles.inputShell,
                { backgroundColor: colors.bgCard, borderColor: colors.border },
              ]}
            >
              <TextInput
                value={chat.input}
                onChangeText={chat.setInput}
                placeholder={chat.isRecordingVoice ? 'Recording...' : 'Message...'}
                placeholderTextColor={chat.isRecordingVoice ? colors.danger : colors.textMuted}
                editable={!chat.isRecordingVoice}
                style={[styles.input, { color: colors.textPrimary }]}
                multiline
                maxLength={4000}
              />
              <Pressable
                onPress={() => void chat.capturePhotoForPreview()}
                disabled={chat.uploading || chat.isRecordingVoice}
                hitSlop={8}
                style={styles.inlineCamBtn}
                accessibilityLabel="Open camera"
              >
                <Ionicons name="camera-outline" size={21} color={colors.textSecondary} />
              </Pressable>
            </View>

            {chat.input.trim() ? (
              <Pressable
                onPress={chat.handleSend}
                style={[styles.sendBtn, { backgroundColor: colors.accent }]}
                accessibilityRole="button"
                accessibilityLabel="Send message"
              >
                <Ionicons name="send" size={17} color={colors.accentOnPrimary} />
              </Pressable>
            ) : (
              <Pressable
                onPressIn={() => void chat.startVoiceRecording()}
                onPressOut={() => void chat.stopVoiceRecordingForPreview()}
                disabled={chat.uploading}
                style={[
                  styles.sendBtn,
                  {
                    backgroundColor: chat.isRecordingVoice ? colors.danger : colors.accent,
                    transform: [{ scale: chat.isRecordingVoice ? 1.12 : 1 }],
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Hold to record voice note"
              >
                <Ionicons
                  name="mic"
                  size={19}
                  color={chat.isRecordingVoice ? '#FFFFFF' : colors.accentOnPrimary}
                />
              </Pressable>
            )}
          </View>
        )}
      </KeyboardAvoidingView>

      {/* + Attachment Sheet (Photo, File, Contact, Location) */}
      <ChatAttachSheet
        visible={attachSheetOpen}
        onClose={() => setAttachSheetOpen(false)}
        onPickPhoto={() => void chat.pickPhotoForPreview()}
        onPickDocument={() => void chat.pickDocumentForPreview()}
        onPickContact={() => void chat.pickAndSendContact()}
        onSendLocation={() => void chat.sendCurrentLocation()}
      />

      {/* Preview Photo / File Before Sending */}
      <ChatMediaPreviewModal
        media={chat.pendingMedia}
        caption={chat.mediaCaption}
        setCaption={chat.setMediaCaption}
        uploading={chat.uploading}
        onCancel={chat.cancelPendingMedia}
        onConfirmSend={() => void chat.confirmSendPendingMedia()}
      />

      {/* Full-Screen Image Viewer + Download Button */}
      <Modal
        visible={Boolean(previewUri)}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewUri(null)}
      >
        <View style={styles.previewBackdrop}>
          <View style={styles.previewActionsTop}>
            {previewUri ? (
              <Pressable
                onPress={() => void openOrDownloadFile(previewUri)}
                style={styles.previewActionCircle}
                hitSlop={10}
                accessibilityLabel="Download original photo"
              >
                <Ionicons name="download-outline" size={22} color="#FFFFFF" />
              </Pressable>
            ) : null}
            <Pressable
              onPress={() => setPreviewUri(null)}
              style={styles.previewActionCircle}
              hitSlop={10}
              accessibilityLabel="Close preview"
            >
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </Pressable>
          </View>
          {previewUri ? (
            <Image source={{ uri: previewUri }} style={styles.previewImg} contentFit="contain" />
          ) : null}
        </View>
      </Modal>

      {/* Long-Press Message Action Sheet */}
      <Modal
        visible={Boolean(selectedMsg)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedMsg(null)}
      >
        <View style={styles.sheetBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setSelectedMsg(null)} />
          {selectedMsg ? (
            <View style={[styles.sheet, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
              <Pressable
                onPress={() => {
                  chat.startReply(selectedMsg);
                  setSelectedMsg(null);
                }}
                style={styles.sheetRow}
              >
                <Ionicons name="arrow-undo-outline" size={19} color={colors.textPrimary} />
                <Text style={[styles.sheetText, { color: colors.textPrimary }]}>Reply</Text>
              </Pressable>

              {selectedMsg.text ? (
                <Pressable
                  onPress={() => {
                    void Clipboard.setStringAsync(selectedMsg.text);
                    setSelectedMsg(null);
                  }}
                  style={styles.sheetRow}
                >
                  <Ionicons name="copy-outline" size={19} color={colors.textPrimary} />
                  <Text style={[styles.sheetText, { color: colors.textPrimary }]}>Copy</Text>
                </Pressable>
              ) : null}

              {selectedMsg.author_id === chat.userId ? (
                <>
                  {selectedMsg.text ? (
                    <Pressable
                      onPress={() => {
                        chat.startEdit(selectedMsg);
                        setSelectedMsg(null);
                      }}
                      style={styles.sheetRow}
                    >
                      <Ionicons name="create-outline" size={19} color={colors.textPrimary} />
                      <Text style={[styles.sheetText, { color: colors.textPrimary }]}>Edit</Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    onPress={() => {
                      chat.handleDelete(selectedMsg);
                      setSelectedMsg(null);
                    }}
                    style={styles.sheetRow}
                  >
                    <Ionicons name="trash-outline" size={19} color={colors.danger} />
                    <Text style={[styles.sheetText, { color: colors.danger }]}>Delete</Text>
                  </Pressable>
                </>
              ) : null}
            </View>
          ) : null}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callBtns: { flexDirection: 'row', gap: 7 },
  headerText: { flex: 1 },
  peerName: { fontSize: 15, fontWeight: '800' },
  statusText: { fontSize: 11.5 },
  messagesContent: { paddingHorizontal: 14, paddingTop: 14, paddingBottom: 16, gap: 8 },
  emptyWrap: { paddingVertical: 40, alignItems: 'center' },
  emptyText: { ...RovantaTypography.caption, textAlign: 'center' },
  msgRow: { flexDirection: 'row' },
  msgMine: { justifyContent: 'flex-end' },
  msgTheirs: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '82%',
    borderRadius: 16,
    paddingHorizontal: 11,
    paddingVertical: 8,
    gap: 4,
  },
  replyQuote: {
    borderLeftWidth: 2,
    borderLeftColor: 'rgba(128,128,128,0.5)',
    paddingLeft: 8,
    marginBottom: 4,
    opacity: 0.85,
  },
  replyAuthor: { fontSize: 11, fontWeight: '700' },
  replyBody: { fontSize: 11 },
  imgWrap: { borderRadius: 10, overflow: 'hidden', marginBottom: 2, width: 224 },
  chatImg: { width: '100%', maxHeight: 320, borderRadius: 10 },
  fileChip: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 3 },
  audioRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 2 },
  fileName: { fontSize: 12.5, fontWeight: '600', maxWidth: 175 },
  callLogRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  msgText: { fontSize: 14, lineHeight: 20 },
  editedTag: { fontSize: 10, opacity: 0.7, textAlign: 'right' },
  deletedText: { fontSize: 12.5, fontStyle: 'italic' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 10,
  },
  bannerText: { fontSize: 12, fontWeight: '600', flex: 1 },
  recCluster: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  recDot: { width: 9, height: 9, borderRadius: 5 },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderTopWidth: 1,
  },
  circleIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputShell: {
    flex: 1,
    minHeight: 42,
    maxHeight: 112,
    borderRadius: 21,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingLeft: 14,
    paddingRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    maxHeight: 104,
  },
  inlineCamBtn: {
    width: 34,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewActionsTop: {
    position: 'absolute',
    top: 52,
    right: 18,
    zIndex: 10,
    flexDirection: 'row',
    gap: 10,
  },
  previewActionCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewImg: { width: '94%', height: '78%' },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: RovantaRadius.xl,
    borderTopRightRadius: RovantaRadius.xl,
    borderTopWidth: 1,
    padding: RovantaSpacing.lg,
    paddingBottom: 30,
    gap: 6,
  },
  sheetRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  sheetText: { fontSize: 15, fontWeight: '700' },
});
