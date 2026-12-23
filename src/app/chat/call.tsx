import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useKeepAwake } from 'expo-keep-awake';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { UserAvatar } from '@/components/ui/UserAvatar';
import {
  flipMobileCamera,
  hangupMobileCall,
  toggleMobileCamera,
  toggleMobileMic,
  toggleMobileSpeaker,
  useMobileCall,
} from '@/features/chat/lib/calls';

function formatTimer(startedAt: number | null): string {
  if (!startedAt) return '00:00';
  const totalSec = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export default function ActiveCallScreen(): React.ReactElement {
  useKeepAwake();
  const call = useMobileCall();
  const [camPerm, requestCamPerm] = useCameraPermissions();
  const [, setTick] = useState(0);

  useEffect(() => {
    if (call.media === 'video' && !camPerm?.granted) {
      void requestCamPerm();
    }
  }, [call.media, camPerm?.granted, requestCamPerm]);

  useEffect(() => {
    if (call.status !== 'active') return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [call.status]);

  useEffect(() => {
    if (call.status === 'idle') {
      router.back();
    }
  }, [call.status]);

  const isVideoActive = call.media === 'video' && !call.cameraOff && Boolean(camPerm?.granted);

  const statusText =
    call.status === 'outgoing'
      ? 'Calling...'
      : call.status === 'connecting'
        ? 'Connecting...'
        : call.status === 'active'
          ? formatTimer(call.startedAt)
          : call.error ?? 'Call ended';

  return (
    <View style={styles.root}>
      {isVideoActive ? (
        <CameraView style={StyleSheet.absoluteFill} facing={call.facing} />
      ) : null}

      <View style={[styles.scrim, isVideoActive && styles.videoScrim]}>
        <SafeAreaView style={styles.safe}>
          <View style={styles.topBlock}>
            <View style={styles.encBadge}>
              <Ionicons name="lock-closed" size={12} color="#D4D4D8" />
              <Text style={styles.encText}>Encrypted MyRydeLink Call</Text>
            </View>

            <UserAvatar
              avatarUrl={call.peer?.avatarUrl}
              fullName={call.peer?.name ?? 'Call'}
              size={92}
              borderWidth={2.5}
              borderColor="rgba(255,255,255,0.4)"
            />
            <Text style={styles.peerName}>{call.peer?.name ?? 'MyRydeLink Member'}</Text>
            <Text style={styles.status}>{statusText}</Text>
          </View>

          <GlassSurface
            interactive
            glassStyle="clear"
            tintColor="rgba(24, 24, 27, 0.52)"
            style={styles.controlsBar}
          >
            <Pressable
              onPress={toggleMobileMic}
              style={[styles.ctrlBtn, call.micMuted && styles.ctrlBtnActive]}
              accessibilityLabel="Toggle microphone"
            >
              <Ionicons
                name={call.micMuted ? 'mic-off' : 'mic'}
                size={23}
                color={call.micMuted ? '#09090B' : '#FFFFFF'}
              />
            </Pressable>

            <Pressable
              onPress={toggleMobileSpeaker}
              style={[styles.ctrlBtn, call.speakerOn && styles.ctrlBtnActive]}
              accessibilityLabel="Toggle speaker"
            >
              <Ionicons
                name={call.speakerOn ? 'volume-high' : 'volume-medium-outline'}
                size={23}
                color={call.speakerOn ? '#09090B' : '#FFFFFF'}
              />
            </Pressable>

            {call.media === 'video' ? (
              <>
                <Pressable
                  onPress={toggleMobileCamera}
                  style={[styles.ctrlBtn, call.cameraOff && styles.ctrlBtnActive]}
                  accessibilityLabel="Toggle camera"
                >
                  <Ionicons
                    name={call.cameraOff ? 'videocam-off' : 'videocam'}
                    size={23}
                    color={call.cameraOff ? '#09090B' : '#FFFFFF'}
                  />
                </Pressable>

                <Pressable
                  onPress={flipMobileCamera}
                  style={styles.ctrlBtn}
                  accessibilityLabel="Switch camera"
                >
                  <Ionicons name="camera-reverse-outline" size={23} color="#FFFFFF" />
                </Pressable>
              </>
            ) : null}

            <Pressable
              onPress={hangupMobileCall}
              style={[styles.ctrlBtn, styles.hangupBtn]}
              accessibilityLabel="End call"
            >
              <Ionicons name="call" size={24} color="#FFFFFF" style={styles.hangupIcon} />
            </Pressable>
          </GlassSurface>
        </SafeAreaView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09090B' },
  scrim: { flex: 1, backgroundColor: '#09090B' },
  videoScrim: { backgroundColor: 'rgba(9, 9, 11, 0.35)' },
  safe: { flex: 1, justifyContent: 'space-between', padding: 24 },
  topBlock: { alignItems: 'center', marginTop: 32, gap: 10 },
  encBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.12)',
    marginBottom: 14,
  },
  encText: { color: '#E4E4E7', fontSize: 11, fontWeight: '600' },
  peerName: { color: '#FFFFFF', fontSize: 24, fontWeight: '800', marginTop: 6 },
  status: { color: '#D4D4D8', fontSize: 15, fontWeight: '600' },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 32,
    backgroundColor: 'rgba(24, 24, 27, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  ctrlBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctrlBtnActive: {
    backgroundColor: '#FFFFFF',
  },
  hangupBtn: {
    backgroundColor: '#E11D48',
  },
  hangupIcon: {
    transform: [{ rotate: '135deg' }],
  },
});
