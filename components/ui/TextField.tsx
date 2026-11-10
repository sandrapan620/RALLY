import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { colors, type as typeScale } from '@/lib/theme';
import { AppText } from './AppText';

export type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  help?: string;
  /** Inline validation message. Shown instead of `help`. */
  error?: string;
};

export function TextField({ label, help, error, onFocus, onBlur, ...rest }: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const border = error ? 'border-danger' : focused ? 'border-ink' : 'border-line';

  return (
    <View className="gap-2">
      <AppText variant="label">{label}</AppText>
      <TextInput
        {...rest}
        accessibilityLabel={rest.accessibilityLabel ?? label}
        placeholderTextColor={colors.ink2}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        className={`min-h-button-lg rounded-input border-[1.5px] bg-surface px-4 text-ink ${border}`}
        style={{ fontFamily: typeScale.body.fontFamily, fontSize: 17 }}
      />
      {error ? (
        <AppText variant="label" tone="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : help ? (
        <AppText variant="label" tone="ink2">
          {help}
        </AppText>
      ) : null}
    </View>
  );
}
