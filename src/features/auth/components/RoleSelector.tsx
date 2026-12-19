import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RovantaRadius, RovantaTypography } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import type { AccountRole } from '../schemas/auth-schemas';

interface RoleOption {
  value: AccountRole;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const ROLE_OPTIONS: readonly RoleOption[] = [
  { value: 'individual', label: 'Renter', icon: 'car-outline' },
  { value: 'business', label: 'Owner', icon: 'key-outline' },
  { value: 'driver', label: 'Pro Driver', icon: 'navigate-outline' },
] as const;

interface RoleSelectorProps {
  value: AccountRole;
  onChange: (role: AccountRole) => void;
  disabled?: boolean;
}

export function RoleSelector({
  value,
  onChange,
  disabled = false,
}: RoleSelectorProps): React.ReactElement {
  const { colors } = useRovantaTheme();

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>Join as</Text>
      <View style={styles.row}>
        {ROLE_OPTIONS.map((opt) => {
          const selected = opt.value === value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => onChange(opt.value)}
              disabled={disabled}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? colors.accentMuted : colors.bgInput,
                  borderColor: selected ? colors.accent : colors.border,
                },
              ]}
              accessibilityRole="radio"
              accessibilityState={{ selected, disabled }}
            >
              <Ionicons
                name={opt.icon}
                size={16}
                color={selected ? colors.accent : colors.textSecondary}
              />
              <Text
                style={[
                  styles.chipTitle,
                  { color: selected ? colors.accent : colors.textPrimary },
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 10,
  },
  label: {
    ...RovantaTypography.label,
    fontSize: 12,
    marginBottom: 5,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    paddingHorizontal: 6,
    borderRadius: RovantaRadius.sm,
    borderWidth: 1.2,
    gap: 5,
  },
  chipTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
});
