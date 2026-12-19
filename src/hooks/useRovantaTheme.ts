import { useCallback } from 'react';
import { useColorScheme } from 'react-native';
import { DarkPalette, LightPalette, type RovantaPalette } from '@/config/theme';
import { useThemeStore, type ThemeMode } from '@/store/theme-store';

export interface RovantaThemeContext {
  colors: RovantaPalette;
  isDark: boolean;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => Promise<void>;
  toggleTheme: () => void;
}

export function useRovantaTheme(): RovantaThemeContext {
  const systemScheme = useColorScheme();
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);

  const isDark = mode === 'dark' || (mode === 'system' && systemScheme !== 'light');
  const colors = isDark ? DarkPalette : LightPalette;

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = isDark ? 'light' : 'dark';
    void setMode(next);
  }, [isDark, setMode]);

  return {
    colors,
    isDark,
    mode,
    setMode,
    toggleTheme,
  };
}
