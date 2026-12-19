import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type ReturnKeyTypeOptions,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

interface FormInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  icon: keyof typeof Ionicons.glyphMap;
  error?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  autoComplete?: TextInputProps['autoComplete'];
  returnKeyType?: ReturnKeyTypeOptions;
  onSubmitEditing?: () => void;
  maxLength?: number;
  editable?: boolean;
  compact?: boolean;
  containerStyle?: ViewStyle;
}

export function FormInput({
  label,
  value,
  onChangeText,
  onBlur,
  placeholder,
  icon,
  error,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  autoComplete,
  returnKeyType = 'next',
  onSubmitEditing,
  maxLength,
  editable = true,
  compact = false,
  containerStyle,
}: FormInputProps): React.ReactElement {
  const { colors } = useRovantaTheme();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const borderColor = error
    ? colors.danger
    : focused
      ? colors.borderFocus
      : colors.border;

  return (
    <View style={[compact ? styles.compactContainer : styles.container, containerStyle]}>
      <Text style={[styles.label, compact && styles.compactLabel, { color: colors.textSecondary }]}>
        {label}
      </Text>
      <View
        style={[
          styles.inputRow,
          compact && styles.compactInputRow,
          { backgroundColor: colors.bgInput, borderColor },
        ]}
      >
        <Ionicons
          name={icon}
          size={compact ? 16 : 18}
          color={focused ? colors.accent : colors.textMuted}
        />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={secureTextEntry && !revealed}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          maxLength={maxLength}
          editable={editable}
          style={[styles.input, compact && styles.compactInput, { color: colors.textPrimary }]}
          selectionColor={colors.accent}
        />
        {secureTextEntry ? (
          <Pressable
            onPress={() => setRevealed((prev) => !prev)}
            hitSlop={10}
            accessibilityLabel={revealed ? 'Hide password' : 'Show password'}
          >
            <Ionicons
              name={revealed ? 'eye-off-outline' : 'eye-outline'}
              size={18}
              color={colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={[styles.errorText, { color: colors.danger }]} numberOfLines={1}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: RovantaSpacing.md,
  },
  compactContainer: {
    marginBottom: 9,
  },
  label: {
    ...RovantaTypography.label,
    marginBottom: 6,
  },
  compactLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  inputRow: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: RovantaRadius.md,
    borderWidth: 1.2,
    paddingHorizontal: 13,
  },
  compactInputRow: {
    height: 43,
    gap: 8,
    borderRadius: 12,
    paddingHorizontal: 11,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    paddingVertical: 0,
  },
  compactInput: {
    fontSize: 14,
  },
  errorText: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 3,
  },
});
