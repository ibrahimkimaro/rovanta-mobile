import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandButton } from '@/components/ui/BrandButton';
import { RovantaRadius, RovantaSpacing } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { mapApiError } from '@/lib/errors';
import { submitSelfieLivenessRequest, type LivenessResult } from '../api/kyc-api';

const CHALLENGES: readonly string[] = [
  'Smile naturally at the camera',
  'Turn your head slightly to the left',
  'Turn your head slightly to the right',
];

interface SelfieLivenessModalProps {
  visible: boolean;
  onClose: () => void;
  onCompleted?: (result: LivenessResult) => void;
}

export function SelfieLivenessModal({
  visible,
  onClose,
  onCompleted,
}: SelfieLivenessModalProps): React.ReactElement {
  const { colors } = useRovantaTheme();
  const [perm, requestPerm] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [challenge, setChallenge] = useState<string>(CHALLENGES[0]);
  const [frame1Uri, setFrame1Uri] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LivenessResult | null>(null);

  useEffect(() => {
    if (visible) {
      setStep(1);
      setFrame1Uri(null);
      setResult(null);
      setError(null);
      setChallenge(CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)]);
      if (!perm?.granted) {
        void requestPerm();
      }
    } else {
      abortRef.current?.abort();
    }
  }, [visible, perm?.granted, requestPerm]);

  const captureCompressedFrame = async (): Promise<string | null> => {
    const cam = cameraRef.current;
    if (!cam) return null;
    const snap = await cam.takePictureAsync({ quality: 0.7 });
    if (!snap?.uri) return null;
    const compressed = await ImageManipulator.manipulateAsync(
      snap.uri,
      [{ resize: { width: 720 } }],
      { compress: 0.68, format: ImageManipulator.SaveFormat.JPEG }
    );
    return compressed.uri;
  };

  const handleCapture = async (): Promise<void> => {
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      const uri = await captureCompressedFrame();
      if (!uri) {
        setError('Could not capture photo. Please keep your face centered.');
        return;
      }

      if (step === 1) {
        setFrame1Uri(uri);
        setStep(2);
        return;
      }

      if (step === 2 && frame1Uri) {
        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        const res = await submitSelfieLivenessRequest(
          {
            challengePrompt: challenge,
            frame1Uri,
            frame2Uri: uri,
          },
          controller.signal
        );
        setResult(res);
        setStep(3);
        onCompleted?.(res);
      }
    } catch (err: unknown) {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setError(mapped.message);
      }
    } finally {
      setBusy(false);
    }
  };

  const triageColor =
    result?.triage === 'GREEN'
      ? colors.success
      : result?.triage === 'RED'
        ? colors.danger
        : colors.warning;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.root}>
        <View style={styles.topBar}>
          <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={10}>
            <Ionicons name="close" size={22} color="#FFFFFF" />
          </Pressable>
          <Text style={styles.title}>AI Live Selfie Verification</Text>
          <View style={{ width: 38 }} />
        </View>

        {step === 3 && result ? (
          <View style={styles.resultWrap}>
            <View style={[styles.badgeCircle, { borderColor: triageColor }]}>
              <Ionicons
                name={
                  result.triage === 'GREEN'
                    ? 'shield-checkmark'
                    : result.triage === 'RED'
                      ? 'alert-circle'
                      : 'time'
                }
                size={46}
                color={triageColor}
              />
            </View>
            <Text style={styles.resultHeading}>
              {result.triage === 'GREEN'
                ? 'Liveness Verified'
                : result.triage === 'RED'
                  ? 'Retry Recommended'
                  : 'Queued for Review'}
            </Text>
            <Text style={[styles.triagePill, { color: triageColor }]}>
              {result.triage} TRIAGE · {result.confidence_score}% CONFIDENCE
            </Text>
            <Text style={styles.resultSummary}>{result.summary}</Text>

            <View style={styles.resultActions}>
              {result.triage === 'RED' ? (
                <BrandButton
                  label="Try Again"
                  icon="refresh-outline"
                  variant="secondary"
                  onPress={() => {
                    setStep(1);
                    setFrame1Uri(null);
                    setResult(null);
                  }}
                />
              ) : null}
              <BrandButton label="Done" onPress={onClose} />
            </View>
          </View>
        ) : !perm?.granted ? (
          <View style={styles.resultWrap}>
            <Ionicons name="camera-outline" size={44} color="#A1A1AA" />
            <Text style={styles.resultHeading}>Camera Access Needed</Text>
            <Text style={styles.resultSummary}>
              Allow front camera access to complete your 2-step live selfie verification.
            </Text>
            <BrandButton label="Allow Camera" onPress={() => void requestPerm()} />
          </View>
        ) : (
          <>
            <View style={styles.cameraStage}>
              <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="front" />
              <View style={styles.ovalOverlay} pointerEvents="none">
                <View style={[styles.ovalFrame, { borderColor: step === 1 ? '#FFFFFF' : '#10B981' }]} />
              </View>
            </View>

            <View style={styles.bottomCard}>
              <Text style={styles.stepPill}>STEP {step} OF 2</Text>
              <Text style={styles.promptText}>
                {step === 1 ? 'Look straight at the camera' : challenge}
              </Text>
              <Text style={styles.hintText}>
                Good lighting, remove sunglasses. Encrypted under Tanzania PDPA 2022.
              </Text>
              {error ? <Text style={styles.errText}>{error}</Text> : null}

              <Pressable
                onPress={() => void handleCapture()}
                disabled={busy}
                style={[styles.shutterBtn, busy && { opacity: 0.6 }]}
                accessibilityLabel="Capture selfie"
              >
                {busy ? (
                  <ActivityIndicator color="#09090B" />
                ) : (
                  <View style={styles.shutterInner} />
                )}
              </Pressable>
            </View>
          </>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09090B' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  cameraStage: {
    flex: 1,
    marginHorizontal: 18,
    borderRadius: RovantaRadius.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  ovalOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ovalFrame: {
    width: 230,
    height: 300,
    borderRadius: 125,
    borderWidth: 3,
    borderStyle: 'dashed',
  },
  bottomCard: {
    padding: RovantaSpacing.lg,
    alignItems: 'center',
    gap: 8,
  },
  stepPill: { color: '#10B981', fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  promptText: { color: '#FFFFFF', fontSize: 19, fontWeight: '800', textAlign: 'center' },
  hintText: { color: '#A1A1AA', fontSize: 12, textAlign: 'center' },
  errText: { color: '#FB7185', fontSize: 12, fontWeight: '600', textAlign: 'center' },
  shutterBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  shutterInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 3,
    borderColor: '#09090B',
  },
  resultWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 12,
  },
  badgeCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultHeading: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  triagePill: { fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  resultSummary: { color: '#D4D4D8', fontSize: 13.5, textAlign: 'center', lineHeight: 20 },
  resultActions: { width: '100%', gap: 10, marginTop: 14 },
});
