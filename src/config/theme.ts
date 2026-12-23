export interface RovantaPalette {
  bgPrimary: string;
  bgSecondary: string;
  bgElevated: string;
  bgCard: string;
  bgInput: string;
  tabBarBg: string;

  accent: string;
  accentLight: string;
  accentDark: string;
  accentOnPrimary: string;
  accentMuted: string;
  accentBorder: string;

  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;

  border: string;
  borderFocus: string;
  borderSubtle: string;

  success: string;
  successMuted: string;
  successText: string;
  warning: string;
  warningMuted: string;
  danger: string;
  dangerMuted: string;
  dangerText: string;
  info: string;
  infoMuted: string;

  gradientHero: readonly [string, string, string];
  gradientAccent: readonly [string, string];
}

export const DarkPalette: RovantaPalette = {
  // True MyRydeLink Obsidian Monochrome (matching website dark mode)
  bgPrimary: '#09090B',
  bgSecondary: '#111113',
  bgElevated: '#141417',
  bgCard: '#16161A',
  bgInput: '#0E0E11',
  tabBarBg: '#121215',

  accent: '#FFFFFF',
  accentLight: '#F4F4F5',
  accentDark: '#D4D4D8',
  accentOnPrimary: '#0A0A0A',
  accentMuted: 'rgba(255, 255, 255, 0.10)',
  accentBorder: 'rgba(255, 255, 255, 0.28)',

  textPrimary: '#FAFAFA',
  textSecondary: '#A1A1AA',
  textMuted: '#71717A',
  textInverse: '#09090B',

  border: 'rgba(255, 255, 255, 0.11)',
  borderFocus: '#FFFFFF',
  borderSubtle: 'rgba(255, 255, 255, 0.06)',

  success: '#10B981',
  successMuted: 'rgba(16, 185, 129, 0.14)',
  successText: '#6EE7B7',
  warning: '#F59E0B',
  warningMuted: 'rgba(245, 158, 11, 0.14)',
  danger: '#F43F5E',
  dangerMuted: 'rgba(244, 63, 94, 0.14)',
  dangerText: '#FDA4AF',
  info: '#38BDF8',
  infoMuted: 'rgba(56, 189, 248, 0.14)',

  gradientHero: ['#09090B', '#121216', '#09090B'],
  gradientAccent: ['#FFFFFF', '#E4E4E7'],
};

export const LightPalette: RovantaPalette = {
  // Crisp MyRydeLink Monochrome Light (matching website light mode)
  bgPrimary: '#F7F7F8',
  bgSecondary: '#EFEFF1',
  bgElevated: '#FFFFFF',
  bgCard: '#FFFFFF',
  bgInput: '#F9FAFB',
  tabBarBg: '#FFFFFF',

  accent: '#0A0A0A',
  accentLight: '#27272A',
  accentDark: '#000000',
  accentOnPrimary: '#FFFFFF',
  accentMuted: 'rgba(10, 10, 10, 0.07)',
  accentBorder: 'rgba(10, 10, 10, 0.26)',

  textPrimary: '#0A0A0A',
  textSecondary: '#52525B',
  textMuted: '#71717A',
  textInverse: '#FFFFFF',

  border: '#E4E4E7',
  borderFocus: '#0A0A0A',
  borderSubtle: '#F4F4F5',

  success: '#059669',
  successMuted: 'rgba(5, 150, 105, 0.10)',
  successText: '#047857',
  warning: '#D97706',
  warningMuted: 'rgba(217, 119, 6, 0.10)',
  danger: '#E11D48',
  dangerMuted: 'rgba(225, 29, 72, 0.09)',
  dangerText: '#BE123C',
  info: '#0284C7',
  infoMuted: 'rgba(2, 132, 199, 0.10)',

  gradientHero: ['#F7F7F8', '#FFFFFF', '#F4F4F5'],
  gradientAccent: ['#18181B', '#0A0A0A'],
};

// Default fallback export
export const RovantaColors = DarkPalette;

export const RovantaSpacing = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  xxl: 40,
} as const;

export const RovantaRadius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const RovantaTypography = {
  hero: { fontSize: 30, lineHeight: 36, fontWeight: '800' as const, letterSpacing: -0.6 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' as const, letterSpacing: -0.4 },
  subtitle: { fontSize: 15, lineHeight: 21, fontWeight: '500' as const },
  body: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '600' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const },
} as const;
