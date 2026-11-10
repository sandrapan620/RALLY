import { View } from 'react-native';

import { strings } from '@/lib/strings';
import { AppText } from './AppText';
import { Button, type ButtonProps } from './Button';

export type EmptyStateProps = {
  emoji?: string;
  title?: string;
  body?: string;
  action?: Pick<ButtonProps, 'label' | 'onPress' | 'accessibilityLabel'>;
};

/** Shared empty state for data screens. Say what will appear here and how to get it. */
export function EmptyState({ emoji = '🌱', title = strings.ui.emptyTitle, body, action }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center gap-3 p-8">
      <AppText variant="display" importantForAccessibility="no">
        {emoji}
      </AppText>
      <AppText variant="title2" className="text-center">
        {title}
      </AppText>
      {body ? (
        <AppText variant="body" tone="ink2" className="text-center">
          {body}
        </AppText>
      ) : null}
      {action ? <Button variant="secondary" size="md" {...action} /> : null}
    </View>
  );
}
