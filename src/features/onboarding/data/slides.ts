import type { Ionicons } from '@expo/vector-icons';

export interface OnboardingSlideItem {
  id: string;
  badge: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  secondaryIcon: keyof typeof Ionicons.glyphMap;
  highlights: readonly string[];
}

export const ONBOARDING_SLIDES: readonly OnboardingSlideItem[] = [
  {
    id: 'verified-vehicles',
    badge: 'VERIFIED FLEETS',
    title: 'Rent Verified Vehicles Across Tanzania',
    description:
      'From Dar es Salaam city sedans to Arusha safari 4x4s — book inspected vehicles directly from verified owners.',
    icon: 'car-sport',
    secondaryIcon: 'shield-checkmark',
    highlights: ['Upfront TZS Pricing', 'Inspected Fleet Owners', 'Instant Booking'],
  },
  {
    id: 'pro-drivers',
    badge: 'PRO DRIVERS',
    title: 'Hire Trusted Professional Drivers',
    description:
      'Every driver undergoes NIDA and driving licence review so you travel with confidence for business, airport, or upcountry trips.',
    icon: 'navigate-circle',
    secondaryIcon: 'person-circle',
    highlights: ['NIDA & Licence Reviewed', 'Live Route Tracking', 'City & Upcountry'],
  },
  {
    id: 'secure-direct',
    badge: 'BUILT FOR TRUST',
    title: 'Encrypted Chat, Calls & Direct Booking',
    description:
      'Coordinate pickup in real time with private voice/video calls, transparent protection policies, and PDPA 2022 data privacy.',
    icon: 'lock-closed',
    secondaryIcon: 'chatbubbles',
    highlights: ['Encrypted In-App Calls', 'PDPA 2022 Privacy', '24/7 Support AI'],
  },
] as const;
