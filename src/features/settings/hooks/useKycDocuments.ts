import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as DocumentPicker from 'expo-document-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import * as WebBrowser from 'expo-web-browser';
import { Env } from '@/config/env';
import { mapApiError } from '@/lib/errors';
import {
  fetchDocumentAccessTicket,
  fetchMyVerificationDocuments,
  requestDocumentDeletion,
  submitVerificationDocumentRequest,
  type KycDocType,
  type VerificationDocument,
} from '../api/kyc-api';

export interface PickedKycFile {
  uri: string;
  name: string;
  type: string;
}

export function useKycDocuments() {
  const queryClient = useQueryClient();
  const [showDetails, setShowDetails] = useState(false);
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);
  const [loadingPreviewId, setLoadingPreviewId] = useState<string | null>(null);

  // Edit / Submit Modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [docType, setDocType] = useState<KycDocType>('nida');
  const [documentNumber, setDocumentNumber] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [frontFile, setFrontFile] = useState<PickedKycFile | null>(null);
  const [backFile, setBackFile] = useState<PickedKycFile | null>(null);

  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const docsQuery = useQuery({
    queryKey: ['kyc', 'documents'],
    queryFn: ({ signal }) => fetchMyVerificationDocuments(signal),
    staleTime: 30_000,
  });

  const openEditorForDoc = useCallback((doc?: VerificationDocument) => {
    setStatusError(null);
    setStatusSuccess(null);
    if (doc) {
      const normalized = doc.doc_type.toLowerCase();
      const validType: KycDocType =
        normalized === 'driving_licence' ||
        normalized === 'insurance' ||
        normalized === 'latra'
          ? normalized
          : 'nida';
      setDocType(validType);
      setDocumentNumber(doc.document_number ?? '');
      setExpiresAt(doc.expires_at ? doc.expires_at.slice(0, 10) : '');
    } else {
      setDocType('nida');
      setDocumentNumber('');
      setExpiresAt('');
    }
    setFrontFile(null);
    setBackFile(null);
    setEditorOpen(true);
  }, []);

  const pickFileForSide = useCallback(async (side: 'front' | 'back', source: 'photo' | 'pdf') => {
    setStatusError(null);
    try {
      if (source === 'pdf') {
        const res = await DocumentPicker.getDocumentAsync({
          type: ['application/pdf', 'image/*'],
          copyToCacheDirectory: true,
        });
        if (res.canceled || !res.assets[0]) return;
        const a = res.assets[0];
        const picked: PickedKycFile = {
          uri: a.uri,
          name: a.name || `kyc_${side}.pdf`,
          type: a.mimeType || 'application/pdf',
        };
        if (side === 'front') setFrontFile(picked);
        else setBackFile(picked);
        return;
      }

      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setStatusError('Photo permission is required to upload document images.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.85,
      });
      if (res.canceled || !res.assets[0]) return;
      const a = res.assets[0];
      const actions: ImageManipulator.Action[] = [];
      if ((a.width ?? 0) > 1400) {
        actions.push({ resize: { width: 1400 } });
      }
      const compressed = await ImageManipulator.manipulateAsync(a.uri, actions, {
        compress: 0.72,
        format: ImageManipulator.SaveFormat.JPEG,
      });
      const picked: PickedKycFile = {
        uri: compressed.uri,
        name: `kyc_${side}_${Date.now()}.jpg`,
        type: 'image/jpeg',
      };
      if (side === 'front') setFrontFile(picked);
      else setBackFile(picked);
    } catch {
      setStatusError('Could not select document file.');
    }
  }, []);

  const handleViewDocument = useCallback(
    async (doc: VerificationDocument, side: 'front' | 'back') => {
      setStatusError(null);
      setLoadingPreviewId(`${doc.id}-${side}`);
      try {
        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        const ticket = await fetchDocumentAccessTicket(doc.id, side, controller.signal);
        const fullUrl = `${Env.apiBaseUrl}${ticket.url}`;
        const mime = (side === 'back' ? doc.back_image_mime : doc.image_mime) ?? '';

        if (mime.toLowerCase().includes('pdf')) {
          await WebBrowser.openBrowserAsync(fullUrl);
        } else {
          setPreviewImage({
            url: fullUrl,
            title: `${doc.doc_label} (${side === 'back' ? 'Back' : 'Front'})`,
          });
        }
      } catch (err: unknown) {
        const mapped = mapApiError(err);
        if (mapped.code !== 'CANCELLED') {
          setStatusError(mapped.message);
        }
      } finally {
        setLoadingPreviewId(null);
      }
    },
    []
  );

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (documentNumber.trim().length < 4) {
        throw new Error('Enter a valid document number.');
      }
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      return submitVerificationDocumentRequest(
        {
          docType,
          documentNumber,
          expiresAt,
          frontFile,
          backFile,
        },
        controller.signal
      );
    },
    onSuccess: () => {
      setEditorOpen(false);
      setStatusError(null);
      setStatusSuccess('Document saved and submitted for verification.');
      void queryClient.invalidateQueries({ queryKey: ['kyc', 'documents'] });
      void queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setStatusError(mapped.message);
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (docId: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return requestDocumentDeletion(
        docId,
        'User requested document removal under PDPA 2022 via MyRydeLink Mobile.',
        controller.signal
      );
    },
    onSuccess: () => {
      setStatusError(null);
      setStatusSuccess('Deletion request submitted under PDPA 2022.');
      void queryClient.invalidateQueries({ queryKey: ['kyc', 'documents'] });
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setStatusError(mapped.message);
      }
    },
  });

  return {
    documents: docsQuery.data ?? [],
    isLoading: docsQuery.isLoading,
    showDetails,
    setShowDetails,
    previewImage,
    setPreviewImage,
    loadingPreviewId,
    handleViewDocument,
    editorOpen,
    setEditorOpen,
    openEditorForDoc,
    docType,
    setDocType,
    documentNumber,
    setDocumentNumber,
    expiresAt,
    setExpiresAt,
    frontFile,
    backFile,
    pickFileForSide,
    isSubmitting: submitMutation.isPending,
    handleSubmitDoc: () => {
      if (!submitMutation.isPending) {
        setStatusError(null);
        submitMutation.mutate();
      }
    },
    isDeleting: deleteMutation.isPending,
    handleDeleteDoc: (docId: string) => {
      if (!deleteMutation.isPending) {
        setStatusError(null);
        deleteMutation.mutate(docId);
      }
    },
    statusError,
    statusSuccess,
  };
}
