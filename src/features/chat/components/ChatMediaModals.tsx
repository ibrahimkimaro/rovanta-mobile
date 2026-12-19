import React from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { RovantaRadius, RovantaSpacing } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import type { PendingChatMedia, PendingVoiceNote } from '../hooks/useChatThread';

interface AttachSheetProps {
  visible: boolean;
  onClose: () => void;
  onPickPhoto: () => void;
  onPickDocument: () => void;
  onPickContact: () => void;
  onSendLocation: () => void;
}

export function ChatAttachSheet({
  visible,
  onClose,
  onPickPhoto,
  onPickDocument,
  onPickContact,
  onSendLocation,
}: AttachSheetProps): React.ReactElement {
  const { colors } = useRovantaTheme();

  const tiles: readonly {
    id: string;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    tint: string;
    onPress: () => void;
  }[] = [
    { id: 'photo', label: 'Gallery', icon: 'images-outline', tint: '#3B82F6', onPress: onPickPhoto },
    { id: 'file', label: 'Document', icon: 'document-text-outline', tint: '#8B5CF6', onPress: onPickDocument },
    { id: 'contact', label: 'Contact', icon: 'person-outline', tint: '#10B981', onPress: onPickContact },
    { id: 'location', label: 'Location', icon: 'location-outline', tint: '#F59E0B', onPress: onSendLocation },
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>Share in Chat</Text>
          <View style={styles.grid}>
            {tiles.map((t) => (
              <Pressable
                key={t.id}
                onPress={() => {
                  onClose();
                  t.onPress();
                }}
                style={({ pressed }) => [styles.tile, pressed && { opacity: 0.72 }]}
              >
                <View style={[styles.tileIcon, { backgroundColor: `${t.tint}22`, borderColor: `${t.tint}55` }]}>
                  <Ionicons name={t.icon} size={23} color={t.tint} />
                </View>
                <Text style={[styles.tileLabel, { color: colors.textPrimary }]}>{t.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

interface MediaPreviewModalProps {
  media: PendingChatMedia | null;
  caption: string;
  setCaption: (v: string) => void;
  uploading: boolean;
  onCancel: () => void;
  onConfirmSend: () => void;
}

export function ChatMediaPreviewModal({
  media,
  caption,
  setCaption,
  uploading,
  onCancel,
  onConfirmSend,
}: MediaPreviewModalProps): React.ReactElement {
  const { colors } = useRovantaTheme();

  return (
    <Modal visible={Boolean(media)} transparent animationType="slide" onRequestClose={onCancel}>
      <View style={styles.previewRoot}>
        <View style={styles.previewTop}>
          <Pressable onPress={onCancel} disabled={uploading} style={styles.topCircleBtn} hitSlop={10}>
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </Pressable>
          <Text style={styles.previewHeading} numberOfLines={1}>
            {media?.kind === 'image' ? 'Preview Photo' : 'Preview File'}
          </Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.previewCenter}>
          {media?.kind === 'image' ? (
            <Image
              source={{ uri: media.uri }}
              style={styles.fullPreviewImg}
              contentFit="contain"
            />
          ) : media ? (
            <View style={[styles.docCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
              <Ionicons name="document-text" size={44} color={colors.accent} />
              <Text style={[styles.docName, { color: colors.textPrimary }]} numberOfLines={2}>
                {media.filename}
              </Text>
              {media.size ? (
                <Text style={[styles.docMeta, { color: colors.textSecondary }]}>
                  {(media.size / 1024).toFixed(1)} KB
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>

        <View style={[styles.captionBar, { backgroundColor: colors.bgCard, borderTopColor: colors.border }]}>
          <TextInput
            value={caption}
            onChangeText={setCaption}
            placeholder="Add a caption..."
            placeholderTextColor={colors.textMuted}
            style={[
              styles.captionInput,
              { backgroundColor: colors.bgInput, borderColor: colors.border, color: colors.textPrimary },
            ]}
          />
          <Pressable
            onPress={onConfirmSend}
            disabled={uploading}
            style={[styles.sendCircle, { backgroundColor: colors.accent }]}
            accessibilityLabel="Confirm and send"
          >
            {uploading ? (
              <ActivityIndicator size="small" color={colors.accentOnPrimary} />
            ) : (
              <Ionicons name="send" size={18} color={colors.accentOnPrimary} />
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

interface VoicePreviewBarProps {
  voiceNote: PendingVoiceNote;
  uploading: boolean;
  onDiscard: () => void;
  onSend: () => void;
}

export function VoicePreviewBar({
  voiceNote,
  uploading,
  onDiscard,
  onSend,
}: VoicePreviewBarProps): React.ReactElement {
  const { colors } = useRovantaTheme();
  const player = useAudioPlayer(voiceNote.uri);
  const status = useAudioPlayerStatus(player);

  const toggleListen = (): void => {
    if (status.playing) {
      player.pause();
    } else {
      if (status.didJustFinish) {
        void player.seekTo(0);
      }
      player.play();
    }
  };

  const sec = Math.round(status.playing ? status.currentTime : voiceNote.durationSec);
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');

  return (
    <View
      style={[
        styles.voiceBar,
        { backgroundColor: colors.bgElevated, borderTopColor: colors.borderSubtle },
      ]}
    >
      <Pressable onPress={onDiscard} disabled={uploading} hitSlop={8} accessibilityLabel="Discard voice note">
        <Ionicons name="trash-outline" size={21} color={colors.danger} />
      </Pressable>

      <Pressable onPress={toggleListen} style={styles.voicePlayBtn} accessibilityLabel="Listen to voice note">
        <Ionicons
          name={status.playing ? 'pause-circle' : 'play-circle'}
          size={30}
          color={colors.textPrimary}
        />
        <View style={styles.flex}>
          <Text style={[styles.voiceTitle, { color: colors.textPrimary }]}>
            {status.playing ? 'Playing preview...' : 'Tap to listen before sending'}
          </Text>
          <Text style={[styles.voiceTimer, { color: colors.textSecondary }]}>
            Voice note · {mm}:{ss}
          </Text>
        </View>
      </Pressable>

      <Pressable
        onPress={onSend}
        disabled={uploading}
        style={[styles.sendCircle, { backgroundColor: colors.accent }]}
        accessibilityLabel="Send voice note"
      >
        {uploading ? (
          <ActivityIndicator size="small" color={colors.accentOnPrimary} />
        ) : (
          <Ionicons name="send" size={17} color={colors.accentOnPrimary} />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: RovantaRadius.xl,
    borderTopRightRadius: RovantaRadius.xl,
    borderTopWidth: 1,
    padding: RovantaSpacing.lg,
    paddingBottom: 32,
    gap: 14,
  },
  sheetTitle: { fontSize: 15.5, fontWeight: '800' },
  grid: { flexDirection: 'row', justifyContent: 'space-around', gap: 10 },
  tile: { alignItems: 'center', gap: 6, width: 72 },
  tileIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLabel: { fontSize: 12, fontWeight: '600' },
  previewRoot: { flex: 1, backgroundColor: '#09090B' },
  previewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 52,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  topCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewHeading: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  previewCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  fullPreviewImg: { width: '100%', height: '100%' },
  docCard: {
    width: '86%',
    borderRadius: RovantaRadius.xl,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  docName: { fontSize: 15, fontWeight: '700', textAlign: 'center' },
  docMeta: { fontSize: 12 },
  captionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    paddingBottom: 28,
    borderTopWidth: 1,
  },
  captionInput: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 14,
  },
  sendCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  voicePlayBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  flex: { flex: 1 },
  voiceTitle: { fontSize: 13, fontWeight: '700' },
  voiceTimer: { fontSize: 11.5 },
});
