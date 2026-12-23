import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { BrandButton } from '@/components/ui/BrandButton';
import { FormInput } from '@/components/ui/FormInput';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import type { KycDocType, VerificationDocument } from '@/features/settings/api/kyc-api';
import { SelfieLivenessModal } from '@/features/settings/components/SelfieLivenessModal';
import { SettingsPageShell } from '@/features/settings/components/SettingsPageShell';
import { useKycDocuments } from '@/features/settings/hooks/useKycDocuments';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useTranslation } from '@/i18n/useTranslation';
import { useAuthStore } from '@/store/auth-store';

const DOC_TYPES: readonly { key: KycDocType; label: string }[] = [
  { key: 'nida', label: 'NIDA / ID' },
  { key: 'driving_licence', label: 'Driving Licence' },
  { key: 'insurance', label: 'Insurance' },
  { key: 'latra', label: 'LATRA' },
];

export default function KycSettingsScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const k = useKycDocuments();
  const [revealNumbers, setRevealNumbers] = useState(false);
  const [livenessOpen, setLivenessOpen] = useState(false);

  const status = (user?.verification_status ?? 'UNVERIFIED').toUpperCase();
  const isVerified = status === 'VERIFIED';

  const confirmDelete = (doc: VerificationDocument): void => {
    Alert.alert(
      'Request Document Deletion?',
      `Remove your ${doc.doc_label} (${doc.document_number_masked ?? doc.document_number ?? ''}) under Tanzania PDPA 2022?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => k.handleDeleteDoc(doc.id),
        },
      ]
    );
  };

  return (
    <SettingsPageShell
      title={t('kyc_title')}
      subtitle={t('kyc_sub')}
      error={k.statusError}
      success={k.statusSuccess}
    >
      {/* Top Status Banner + See Details Button */}
      <View
        style={[
          styles.statusCard,
          {
            backgroundColor: isVerified ? colors.successMuted : colors.bgCard,
            borderColor: isVerified ? colors.success : colors.border,
          },
        ]}
      >
        <Ionicons
          name={isVerified ? 'shield-checkmark' : 'shield-half-outline'}
          size={30}
          color={isVerified ? colors.success : colors.accent}
        />
        <Text style={[styles.statusTitle, { color: colors.textPrimary }]}>
          Status: {status.replace(/_/g, ' ')}
        </Text>
        <Text style={[styles.statusSub, { color: colors.textSecondary }]}>
          Every NIDA and driving licence upload is reviewed manually by an authorised MyRydeLink
          administrator and encrypted at rest.
        </Text>

        <View style={styles.topBtnRow}>
          <BrandButton
            label={k.showDetails ? t('kyc_hide_details') : `${t('kyc_see_details')} (${k.documents.length})`}
            icon={k.showDetails ? 'eye-off-outline' : 'eye-outline'}
            variant="secondary"
            compact
            onPress={() => k.setShowDetails((prev) => !prev)}
            style={styles.flex}
          />
          <BrandButton
            label={t('kyc_upload_doc')}
            icon="cloud-upload-outline"
            compact
            onPress={() => k.openEditorForDoc()}
            style={styles.flex}
          />
        </View>
        <BrandButton
          label={t('kyc_live_selfie')}
          icon="scan-outline"
          variant="secondary"
          compact
          onPress={() => setLivenessOpen(true)}
          style={{ width: '100%' }}
        />
      </View>

      {/* Expandable Full KYC Documents & Details Section */}
      {k.showDetails ? (
        <View style={styles.docsSection}>
          <View style={styles.docsHeaderRow}>
            <Text style={[styles.sectionHeader, { color: colors.textPrimary }]}>
              Submitted Identity & Compliance Documents
            </Text>
            <Pressable
              onPress={() => setRevealNumbers((prev) => !prev)}
              hitSlop={8}
              style={styles.revealBtn}
            >
              <Ionicons
                name={revealNumbers ? 'eye-off-outline' : 'eye-outline'}
                size={15}
                color={colors.textSecondary}
              />
              <Text style={[styles.revealText, { color: colors.textSecondary }]}>
                {revealNumbers ? 'Hide IDs' : 'Reveal IDs'}
              </Text>
            </Pressable>
          </View>

          {k.isLoading ? (
            <ActivityIndicator color={colors.accent} style={{ paddingVertical: 18 }} />
          ) : k.documents.length === 0 ? (
            <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
              <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
                No verification documents uploaded yet. Tap "Upload Doc" above to submit your NIDA,
                Passport, or Driving Licence.
              </Text>
            </View>
          ) : (
            k.documents.map((doc) => {
              const docVerified = doc.status.toUpperCase() === 'VERIFIED';
              const docRejected = doc.status.toUpperCase() === 'REJECTED';
              const frontLoading = k.loadingPreviewId === `${doc.id}-front`;
              const backLoading = k.loadingPreviewId === `${doc.id}-back`;

              return (
                <View
                  key={doc.id}
                  style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
                >
                  <View style={styles.docTopRow}>
                    <View style={styles.flex}>
                      <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                        {doc.doc_label}
                      </Text>
                      <Text style={[styles.docNum, { color: colors.textSecondary }]}>
                        {revealNumbers
                          ? doc.document_number || doc.document_number_masked || '—'
                          : doc.document_number_masked || 'Protected (encrypted)'}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.pill,
                        {
                          backgroundColor: docVerified
                            ? colors.successMuted
                            : docRejected
                              ? colors.dangerMuted
                              : colors.warningMuted,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.pillText,
                          {
                            color: docVerified
                              ? colors.successText
                              : docRejected
                                ? colors.dangerText
                                : colors.warning,
                          },
                        ]}
                      >
                        {doc.status.replace(/_/g, ' ')}
                      </Text>
                    </View>
                  </View>

                  {doc.expires_at ? (
                    <Text style={[styles.metaLine, { color: colors.textMuted }]}>
                      Expires: {doc.expires_at.slice(0, 10)}
                    </Text>
                  ) : null}
                  {doc.admin_note ? (
                    <Text style={[styles.metaLine, { color: colors.warning }]}>
                      Admin Note: {doc.admin_note}
                    </Text>
                  ) : null}
                  {doc.deletion_requested_at ? (
                    <Text style={[styles.metaLine, { color: colors.danger }]}>
                      Deletion requested on {doc.deletion_requested_at.slice(0, 10)}
                    </Text>
                  ) : null}

                  {/* Document Preview + Edit + Delete Actions */}
                  <View style={styles.docActions}>
                    {doc.has_image ? (
                      <Pressable
                        onPress={() => void k.handleViewDocument(doc, 'front')}
                        disabled={frontLoading}
                        style={[styles.chipBtn, { backgroundColor: colors.bgInput, borderColor: colors.border }]}
                      >
                        {frontLoading ? (
                          <ActivityIndicator size="small" color={colors.accent} />
                        ) : (
                          <Ionicons name="image-outline" size={14} color={colors.textPrimary} />
                        )}
                        <Text style={[styles.chipBtnText, { color: colors.textPrimary }]}>Front</Text>
                      </Pressable>
                    ) : null}

                    {doc.has_back_image ? (
                      <Pressable
                        onPress={() => void k.handleViewDocument(doc, 'back')}
                        disabled={backLoading}
                        style={[styles.chipBtn, { backgroundColor: colors.bgInput, borderColor: colors.border }]}
                      >
                        {backLoading ? (
                          <ActivityIndicator size="small" color={colors.accent} />
                        ) : (
                          <Ionicons name="images-outline" size={14} color={colors.textPrimary} />
                        )}
                        <Text style={[styles.chipBtnText, { color: colors.textPrimary }]}>Back</Text>
                      </Pressable>
                    ) : null}

                    <Pressable
                      onPress={() => k.openEditorForDoc(doc)}
                      style={[styles.chipBtn, { backgroundColor: colors.bgInput, borderColor: colors.border }]}
                    >
                      <Ionicons name="create-outline" size={14} color={colors.textPrimary} />
                      <Text style={[styles.chipBtnText, { color: colors.textPrimary }]}>Edit</Text>
                    </Pressable>

                    {!doc.deletion_requested_at ? (
                      <Pressable
                        onPress={() => confirmDelete(doc)}
                        disabled={k.isDeleting}
                        style={[styles.chipBtn, { backgroundColor: colors.dangerMuted, borderColor: colors.danger }]}
                      >
                        <Ionicons name="trash-outline" size={14} color={colors.danger} />
                        <Text style={[styles.chipBtnText, { color: colors.dangerText }]}>Delete</Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              );
            })
          )}
        </View>
      ) : null}

      {/* Verification Checklist Summary */}
      <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Verification Checklist
        </Text>
        {[
          {
            id: 'account',
            title: 'Email / Account Verification',
            detail: user?.account_verified ? 'Verified' : 'Pending verification',
            done: Boolean(user?.account_verified),
          },
          {
            id: 'nida',
            title: 'Tanzania NIDA / National ID',
            detail: user?.nida_or_passport ? 'Submitted (encrypted · masked)' : 'Not submitted yet',
            done: Boolean(user?.nida_or_passport) || isVerified,
          },
          {
            id: 'licence',
            title: 'Driving Licence',
            detail: user?.driving_licence_no
              ? 'Submitted (encrypted · masked)'
              : 'Required for Pro Drivers',
            done: Boolean(user?.driving_licence_no) || isVerified,
          },
        ].map((item, idx) => (
          <React.Fragment key={item.id}>
            <View style={styles.checkRow}>
              <Ionicons
                name={item.done ? 'checkmark-circle' : 'ellipse-outline'}
                size={20}
                color={item.done ? colors.success : colors.textMuted}
              />
              <View style={styles.flex}>
                <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                <Text style={[styles.rowSub, { color: colors.textSecondary }]}>{item.detail}</Text>
              </View>
            </View>
            {idx < 2 ? <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} /> : null}
          </React.Fragment>
        ))}
      </View>

      {/* PDPA 2022 Privacy & Secrets Protection Guarantee */}
      <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={styles.pdpaHead}>
          <Ionicons name="lock-closed-outline" size={18} color={colors.success} />
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            PDPA 2022 Privacy & Data Secrets Guarantee
          </Text>
        </View>
        <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
          Your NIDA number, driving licence, and document images are encrypted at rest in private
          storage and masked by default. They are never exposed to renters, vehicle owners, or
          public endpoints. Under Tanzania&apos;s Personal Data Protection Act (2022), every
          document view is audited and you may request secure deletion of your documents at any
          time.
        </Text>
      </View>

      {/* In-App Encrypted Document Preview Modal */}
      <Modal
        visible={Boolean(k.previewImage)}
        transparent
        animationType="fade"
        onRequestClose={() => k.setPreviewImage(null)}
      >
        <View style={styles.previewBackdrop}>
          <View style={styles.previewHeader}>
            <Text style={styles.previewTitle} numberOfLines={1}>
              {k.previewImage?.title ?? 'Document'}
            </Text>
            <Pressable
              onPress={() => k.setPreviewImage(null)}
              style={styles.closeCircle}
              hitSlop={10}
            >
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </Pressable>
          </View>
          {k.previewImage ? (
            <Image
              source={{ uri: k.previewImage.url }}
              style={styles.previewImg}
              contentFit="contain"
            />
          ) : null}
        </View>
      </Modal>

      {/* Edit / Upload Document Modal */}
      <Modal
        visible={k.editorOpen}
        transparent
        animationType="slide"
        onRequestClose={() => k.setEditorOpen(false)}
      >
        <View style={styles.sheetBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => k.setEditorOpen(false)} />
          <View style={[styles.sheet, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
            <View style={styles.sheetHead}>
              <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
                Submit / Edit Document
              </Text>
              <Pressable onPress={() => k.setEditorOpen(false)} hitSlop={10}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetBody}>
              <View style={styles.typeGrid}>
                {DOC_TYPES.map((t) => {
                  const active = k.docType === t.key;
                  return (
                    <Pressable
                      key={t.key}
                      onPress={() => k.setDocType(t.key)}
                      style={[
                        styles.typeChip,
                        {
                          backgroundColor: active ? colors.accent : colors.bgInput,
                          borderColor: active ? colors.accent : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.typeChipText,
                          { color: active ? colors.accentOnPrimary : colors.textPrimary },
                        ]}
                      >
                        {t.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <FormInput
                label={k.docType === 'nida' ? 'NIDA Number (YYYYMMDD-XXXXX-XXXXX-XX)' : 'Document Number'}
                value={k.documentNumber}
                onChangeText={k.setDocumentNumber}
                placeholder={k.docType === 'nida' ? '20030228-15129-00001-10' : 'Enter number'}
                icon="card-outline"
                compact
              />

              {k.docType !== 'nida' ? (
                <FormInput
                  label="Expiry Date (YYYY-MM-DD)"
                  value={k.expiresAt}
                  onChangeText={k.setExpiresAt}
                  placeholder="2028-12-31"
                  icon="calendar-outline"
                  compact
                />
              ) : null}

              <Text style={[styles.uploadLabel, { color: colors.textSecondary }]}>
                Front Document ({k.frontFile ? k.frontFile.name : 'Optional on edit'})
              </Text>
              <View style={styles.topBtnRow}>
                <BrandButton
                  label="Photo"
                  icon="image-outline"
                  variant="secondary"
                  compact
                  onPress={() => void k.pickFileForSide('front', 'photo')}
                  style={styles.flex}
                />
                <BrandButton
                  label="PDF / File"
                  icon="document-outline"
                  variant="secondary"
                  compact
                  onPress={() => void k.pickFileForSide('front', 'pdf')}
                  style={styles.flex}
                />
              </View>

              {k.docType === 'nida' || k.docType === 'driving_licence' ? (
                <>
                  <Text style={[styles.uploadLabel, { color: colors.textSecondary }]}>
                    Back Side ({k.backFile ? k.backFile.name : 'Optional'})
                  </Text>
                  <View style={styles.topBtnRow}>
                    <BrandButton
                      label="Back Photo"
                      icon="images-outline"
                      variant="secondary"
                      compact
                      onPress={() => void k.pickFileForSide('back', 'photo')}
                      style={styles.flex}
                    />
                    <BrandButton
                      label="Back PDF"
                      icon="document-outline"
                      variant="secondary"
                      compact
                      onPress={() => void k.pickFileForSide('back', 'pdf')}
                      style={styles.flex}
                    />
                  </View>
                </>
              ) : null}

              <BrandButton
                label="Save & Submit for Verification"
                icon="shield-checkmark-outline"
                loading={k.isSubmitting}
                onPress={k.handleSubmitDoc}
                style={{ marginTop: 6 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
      <SelfieLivenessModal
        visible={livenessOpen}
        onClose={() => setLivenessOpen(false)}
      />
    </SettingsPageShell>
  );
}

const styles = StyleSheet.create({
  statusCard: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: RovantaSpacing.lg,
    alignItems: 'center',
    gap: 8,
  },
  statusTitle: { ...RovantaTypography.subtitle, fontWeight: '800' },
  statusSub: { ...RovantaTypography.caption, textAlign: 'center', lineHeight: 18 },
  topBtnRow: { flexDirection: 'row', gap: 8, width: '100%', marginTop: 4 },
  flex: { flex: 1 },
  docsSection: { gap: 10 },
  docsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  revealBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  revealText: { fontSize: 11.5, fontWeight: '700' },
  pdpaHead: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  sectionHeader: { fontSize: 14.5, fontWeight: '800', marginTop: 2, flex: 1 },
  card: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: RovantaSpacing.md,
    gap: 9,
  },
  docTopRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  docNum: { fontSize: 12.5, fontWeight: '600', marginTop: 2 },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  pillText: { fontSize: 10, fontWeight: '800' },
  metaLine: { fontSize: 11.5 },
  docActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 2 },
  chipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  chipBtnText: { fontSize: 11.5, fontWeight: '700' },
  sectionTitle: { ...RovantaTypography.label, fontSize: 14 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  rowTitle: { ...RovantaTypography.label, fontSize: 14 },
  rowSub: { ...RovantaTypography.caption, marginTop: 1 },
  divider: { height: 1 },
  bodyText: { ...RovantaTypography.caption, lineHeight: 19 },
  previewBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', justifyContent: 'center' },
  previewHeader: {
    position: 'absolute',
    top: 52,
    left: 18,
    right: 18,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', flex: 1, marginRight: 10 },
  closeCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewImg: { width: '100%', height: '76%' },
  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.58)', justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: RovantaRadius.xl,
    borderTopRightRadius: RovantaRadius.xl,
    borderTopWidth: 1,
    padding: RovantaSpacing.lg,
    paddingBottom: 28,
    maxHeight: '86%',
  },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  sheetTitle: { fontSize: 16.5, fontWeight: '800' },
  sheetBody: { gap: 10, paddingBottom: 10 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  typeChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
  },
  typeChipText: { fontSize: 12, fontWeight: '700' },
  uploadLabel: { fontSize: 12, fontWeight: '600', marginTop: 2 },
});
