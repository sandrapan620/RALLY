import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { strings } from '@/lib/strings';
import { AppText } from './AppText';

export type CodeInputProps = {
  value: string;
  onChangeText: (code: string) => void;
  /** Called once all digits are entered. */
  onComplete?: (code: string) => void;
  length?: number;
  help?: string;
  error?: string;
};

/**
 * One-time sign-in code (Supabase email OTP, 6 digits).
 * A single hidden TextInput keeps iOS/Android code autofill and paste working;
 * the boxes are only a visual.
 */
export function CodeInput({ value, onChangeText, onComplete, length = 6, help, error }: CodeInputProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  const handleChange = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, length);
    onChangeText(digits);
    if (digits.length === length) onComplete?.(digits);
  };

  return (
    <View className="gap-2">
      <AppText variant="label">{strings.ui.codeInputLabel}</AppText>
      <Pressable
        onPress={() => inputRef.current?.focus()}
        accessibilityRole="button"
        accessibilityLabel={strings.ui.codeInputLabel}
        className="flex-row gap-2"
      >
        {Array.from({ length }, (_, i) => {
          const active = focused && i === Math.min(value.length, length - 1);
          return (
            <View
              key={i}
              className={`h-14 w-12 items-center justify-center rounded-input bg-surface border-[1.5px] ${
                error ? 'border-danger' : active ? 'border-ink' : 'border-line'
              }`}
              accessibilityLabel={strings.ui.codeDigit(i + 1, length)}
            >
              <AppText variant="title2" numeric>
                {value[i] ?? ''}
              </AppText>
            </View>
          );
        })}
      </Pressable>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={length}
        accessibilityLabel={strings.ui.codeInputLabel}
        className="absolute h-px w-px opacity-0"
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
