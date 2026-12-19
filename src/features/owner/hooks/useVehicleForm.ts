import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { mapApiError } from '@/lib/errors';
import {
  createVehicleRequest,
  fetchVehicleCategories,
  updateVehicleRequest,
  uploadVehiclePhotoRequest,
} from '../api/owner-api';
import { VehicleFormSchema, type OwnerVehicle } from '../schemas/owner-schemas';

const FALLBACK_CATEGORIES: readonly string[] = [
  'SUV',
  'Safari 4x4',
  'Sedan',
  'Hatchback',
  'Luxury',
  'Van',
  'Pickup',
  'Bus / Coach',
  'Truck / Lorry',
  'Motorcycle',
  'Bajaji / Tuk-Tuk',
];

export const TRANSMISSIONS = ['Automatic', 'Manual'] as const;
export const FUEL_TYPES = ['Petrol', 'Diesel', 'Hybrid', 'Electric'] as const;
export const RENTAL_MODES: readonly { value: 'self_drive' | 'chauffeur' | 'both'; label: string }[] =
  [
    { value: 'both', label: 'Both' },
    { value: 'self_drive', label: 'Self-Drive' },
    { value: 'chauffeur', label: 'With Driver' },
  ];

const MAX_UPLOAD_DIMENSION = 1440;

async function compressVehicleImage(asset: ImagePicker.ImagePickerAsset): Promise<{
  uri: string;
  mime: string;
  name: string;
}> {
  const actions: ImageManipulator.Action[] = [];
  const w = asset.width ?? 0;
  const h = asset.height ?? 0;

  // Preserve original aspect ratio (portrait, square, or landscape) while capping max dimension
  if (w > MAX_UPLOAD_DIMENSION && w >= h) {
    actions.push({ resize: { width: MAX_UPLOAD_DIMENSION } });
  } else if (h > MAX_UPLOAD_DIMENSION && h > w) {
    actions.push({ resize: { height: MAX_UPLOAD_DIMENSION } });
  }

  const processed = await ImageManipulator.manipulateAsync(asset.uri, actions, {
    compress: 0.72,
    format: ImageManipulator.SaveFormat.JPEG,
  });

  return {
    uri: processed.uri,
    mime: 'image/jpeg',
    name: `vehicle_${Date.now()}.jpg`,
  };
}

export function useVehicleForm(vehicleId?: string) {
  const queryClient = useQueryClient();

  const existingVehicle = useMemo(() => {
    if (!vehicleId) return null;
    const cached = queryClient.getQueryData<OwnerVehicle[]>(['owner', 'fleet']);
    return cached?.find((v) => v.id === vehicleId) ?? null;
  }, [queryClient, vehicleId]);

  const categoriesQuery = useQuery({
    queryKey: ['vehicles', 'categories'],
    queryFn: ({ signal }) => fetchVehicleCategories(signal),
    staleTime: 10 * 60_000,
  });

  const categories = useMemo(() => {
    const serverList = categoriesQuery.data?.categories ?? [];
    return serverList.length > 0 ? serverList : [...FALLBACK_CATEGORIES];
  }, [categoriesQuery.data]);

  const isEdit = Boolean(existingVehicle);

  const [title, setTitle] = useState(existingVehicle?.title ?? '');
  const [make, setMake] = useState(existingVehicle?.make ?? '');
  const [model, setModel] = useState(existingVehicle?.model ?? '');
  const [year, setYear] = useState(String(existingVehicle?.year ?? new Date().getFullYear()));
  const [plateNumber, setPlateNumber] = useState(existingVehicle?.plate_number ?? '');
  const [category, setCategory] = useState(existingVehicle?.category ?? 'SUV');
  const [transmission, setTransmission] = useState<'Automatic' | 'Manual'>(
    existingVehicle?.transmission === 'Manual' ? 'Manual' : 'Automatic'
  );
  const [fuelType, setFuelType] = useState<'Petrol' | 'Diesel' | 'Hybrid' | 'Electric'>(
    existingVehicle?.fuel_type === 'Diesel'
      ? 'Diesel'
      : existingVehicle?.fuel_type === 'Hybrid'
        ? 'Hybrid'
        : existingVehicle?.fuel_type === 'Electric'
          ? 'Electric'
          : 'Petrol'
  );
  const [seats, setSeats] = useState(String(existingVehicle?.seats ?? 5));
  const [city, setCity] = useState(existingVehicle?.city ?? 'Dar es Salaam');
  const [rentalMode, setRentalMode] = useState<'self_drive' | 'chauffeur' | 'both'>(
    existingVehicle?.rental_mode === 'self_drive'
      ? 'self_drive'
      : existingVehicle?.rental_mode === 'chauffeur'
        ? 'chauffeur'
        : 'both'
  );
  const [dailyRateTzs, setDailyRateTzs] = useState(
    existingVehicle?.daily_rate_tzs ? String(existingVehicle.daily_rate_tzs) : ''
  );
  const [depositTzs, setDepositTzs] = useState(String(existingVehicle?.deposit_tzs ?? 200000));
  const [descriptionEn, setDescriptionEn] = useState(existingVehicle?.description_en ?? '');
  const [imageUrl, setImageUrl] = useState(existingVehicle?.image_url ?? '');
  const [galleryUrls, setGalleryUrls] = useState<string[]>(existingVehicle?.gallery_urls ?? []);
  const [formError, setFormError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const uploadMutation = useMutation({
    mutationFn: async (asset: ImagePicker.ImagePickerAsset) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const compressed = await compressVehicleImage(asset);
      return uploadVehiclePhotoRequest(
        compressed.uri,
        compressed.mime,
        compressed.name,
        controller.signal
      );
    },
    onSuccess: (uploaded) => {
      setFormError(null);
      setImageUrl(uploaded.url);
      setGalleryUrls((prev) => (prev.includes(uploaded.url) ? prev : [uploaded.url, ...prev]));
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setFormError(mapped.message);
      }
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const parsed = VehicleFormSchema.safeParse({
        title,
        make,
        model,
        year,
        plateNumber,
        category,
        transmission,
        fuelType,
        seats,
        city,
        rentalMode,
        dailyRateTzs,
        depositTzs,
        descriptionEn,
        imageUrl,
      });
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? 'Please check all required fields.');
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const payload = {
        title: parsed.data.title,
        make: parsed.data.make,
        model: parsed.data.model,
        year: parsed.data.year,
        plate_number: parsed.data.plateNumber.toUpperCase(),
        category: parsed.data.category,
        transmission: parsed.data.transmission,
        fuel_type: parsed.data.fuelType,
        seats: parsed.data.seats,
        city: parsed.data.city,
        rental_mode: parsed.data.rentalMode,
        daily_rate_tzs: parsed.data.dailyRateTzs,
        deposit_tzs: parsed.data.depositTzs,
        image_url: parsed.data.imageUrl,
        gallery_urls: galleryUrls.length > 0 ? galleryUrls : [parsed.data.imageUrl],
        description_en: parsed.data.descriptionEn,
        description_sw: parsed.data.descriptionEn,
      };

      if (existingVehicle) {
        return updateVehicleRequest(existingVehicle.id, payload, controller.signal);
      }
      return createVehicleRequest(payload, controller.signal);
    },
    onSuccess: async () => {
      setFormError(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['owner', 'fleet'] }),
        queryClient.invalidateQueries({ queryKey: ['renter', 'vehicles'] }),
      ]);
      router.back();
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setFormError(mapped.message);
      }
    },
  });

  const pickImage = useCallback(
    async (source: 'library' | 'camera') => {
      setFormError(null);
      try {
        const perm =
          source === 'camera'
            ? await ImagePicker.requestCameraPermissionsAsync()
            : await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!perm.granted) {
          setFormError(
            source === 'camera'
              ? 'Camera permission is required to take a vehicle photo.'
              : 'Photo library permission is required to pick a vehicle photo.'
          );
          return;
        }

        // No locked aspect ratio: supports portrait, square, and landscape frames freely
        const options: ImagePicker.ImagePickerOptions = {
          mediaTypes: ['images'],
          allowsEditing: true,
          quality: 0.85,
        };

        const result =
          source === 'camera'
            ? await ImagePicker.launchCameraAsync(options)
            : await ImagePicker.launchImageLibraryAsync(options);

        if (!result.canceled && result.assets[0]) {
          uploadMutation.mutate(result.assets[0]);
        }
      } catch (err: unknown) {
        setFormError(mapApiError(err).message);
      }
    },
    [uploadMutation]
  );

  const handleSubmit = useCallback(() => {
    if (saveMutation.isPending || uploadMutation.isPending) return;
    setFormError(null);
    saveMutation.mutate();
  }, [saveMutation, uploadMutation.isPending]);

  return {
    isEdit,
    categories,
    title,
    setTitle,
    make,
    setMake,
    model,
    setModel,
    year,
    setYear,
    plateNumber,
    setPlateNumber,
    category,
    setCategory,
    transmission,
    setTransmission,
    fuelType,
    setFuelType,
    seats,
    setSeats,
    city,
    setCity,
    rentalMode,
    setRentalMode,
    dailyRateTzs,
    setDailyRateTzs,
    depositTzs,
    setDepositTzs,
    descriptionEn,
    setDescriptionEn,
    imageUrl,
    galleryUrls,
    formError,
    isUploadingPhoto: uploadMutation.isPending,
    isSaving: saveMutation.isPending,
    pickImage,
    handleSubmit,
  };
}
