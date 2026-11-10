import { View } from 'react-native';

import { strings } from '@/lib/strings';
import { AppText } from './AppText';
import { Button } from './Button';

export type ErrorStateProps = {
  emoji?: string;
  title?: string;
  body?: string;
  onRetry?: () => void;
  retrying?: boolean;
};

/**
 * Shared error state. Deliberately not red — red is reserved for incidents.
 * Map stable server error codes to `body` via lib/strings.ts.
 */
export function ErrorState({
  emoji = '🙈',
  title = strings.ui.errorTitle,
  body = strings.ui.errorBody,
  onRetry,
  retrying = false,
}: ErrorStateProps) {
  return (
    <View className="flex-1 items-center justify-center gap-3 p-8" accessibilityRole="alert">
      <AppText variant="display" importantForAccessibility="no">
        {emoji}
      </AppText>
      <AppText variant="title2" className="text-center">
        {title}
      </AppText>
      <AppText variant="body" tone="ink2" className="text-center">
        {body}
      </AppText>
      {onRetry ? <Button label={strings.ui.retry} onPress={onRetry} loading={retrying} size="md" /> : null}
    </View>
  );
}
