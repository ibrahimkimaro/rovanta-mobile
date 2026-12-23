export type TravelScope = 'ALL_TANZANIA' | 'INCLUDE_REGIONS' | 'EXCLUDE_REGIONS' | 'CITY_ONLY';
export type PricingMode = 'daily' | 'hourly' | 'per_km';

export const TANZANIA_REGIONS: readonly string[] = [
  'Dar es Salaam',
  'Arusha',
  'Dodoma',
  'Mwanza',
  'Zanzibar',
  'Kilimanjaro',
  'Mbeya',
  'Morogoro',
  'Tanga',
  'Pwani',
  'Iringa',
  'Tabora',
  'Kigoma',
  'Mtwara',
  'Lindi',
  'Mara',
  'Manyara',
  'Singida',
  'Shinyanga',
  'Kagera',
  'Geita',
  'Katavi',
  'Njombe',
  'Rukwa',
  'Ruvuma',
  'Simiyu',
  'Songwe',
];

export const TRAVEL_SCOPE_OPTIONS: readonly {
  value: TravelScope;
  labelEn: string;
  labelSw: string;
  descEn: string;
  descSw: string;
}[] = [
  {
    value: 'ALL_TANZANIA',
    labelEn: 'All Tanzania',
    labelSw: 'Tanzania Nzima',
    descEn: 'Allowed to travel to any region in Tanzania',
    descSw: 'Inaruhusiwa kusafiri mkoa wowote Tanzania',
  },
  {
    value: 'INCLUDE_REGIONS',
    labelEn: 'Selected Regions Only',
    labelSw: 'Mikoa Maalum Pekee',
    descEn: 'Only allow trips inside the regions you select',
    descSw: 'Ruhusu safari ndani ya mikoa utakayochagua tu',
  },
  {
    value: 'EXCLUDE_REGIONS',
    labelEn: 'Exclude Regions',
    labelSw: 'Ondoa Baadhi ya Mikoa',
    descEn: 'All Tanzania except the regions you exclude',
    descSw: 'Tanzania nzima isipokuwa mikoa utakayoiondoa',
  },
  {
    value: 'CITY_ONLY',
    labelEn: 'Base City Only',
    labelSw: 'Ndani ya Mji Pekee',
    descEn: 'Stays within the vehicle base city only',
    descSw: 'Inabaki ndani ya mji wake wa msingi pekee',
  },
];

export const VEHICLE_USE_CASES: readonly string[] = [
  'Moving & Cargo',
  'City Errands',
  'Upcountry Travel',
  'Safari & Tourism',
  'Airport Transfer',
  'Wedding & VIP',
];

export function formatTravelScopeBadge(
  scope?: string | null,
  city?: string | null,
  allowed?: readonly string[],
  excluded?: readonly string[]
): string {
  const s = (scope || 'ALL_TANZANIA').toUpperCase();
  if (s === 'CITY_ONLY') return `${city || 'City'} only`;
  if (s === 'INCLUDE_REGIONS') {
    if (!allowed || allowed.length === 0) return 'Selected regions';
    return allowed.length <= 2 ? allowed.join(', ') : `${allowed[0]} +${allowed.length - 1} regions`;
  }
  if (s === 'EXCLUDE_REGIONS') {
    if (!excluded || excluded.length === 0) return 'All Tanzania';
    return excluded.length === 1 ? `Excl. ${excluded[0]}` : `Excl. ${excluded.length} regions`;
  }
  return 'All Tanzania';
}
