import { IconCamera, IconPhoto, IconX } from '@tabler/icons-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, View } from 'react-native';

import { AppText, Button, IconButton } from '@/components/ui';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.incidents.new;

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  quality: 0.6,
  // No EXIF: it can hold the phone's GPS and details we don't need to keep.
  exif: false,
};

type PhotoFieldProps = {
  uri: string | null;
  onChange: (uri: string | null) => void;
};

/** Optional incident photo. The "avoid faces" reminder is the photo buttons' screen-reader hint (AGENTS.md). */
export function PhotoField({ uri, onChange }: PhotoFieldProps) {
  const [cameraDenied, setCameraDenied] = useState(false);

  const take = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setCameraDenied(true);
      return;
    }
    setCameraDenied(false);
    const result = await ImagePicker.launchCameraAsync(PICKER_OPTIONS);
    if (!result.canceled) onChange(result.assets[0]?.uri ?? null);
  };

  const choose = async () => {
    const result = await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
    if (!result.canceled) onChange(result.assets[0]?.uri ?? null);
  };

  return (
    <View className="gap-2">
      <AppText variant="label">{s.photoLabel}</AppText>

      {uri ? (
        <View className="flex-row items-center gap-3 rounded-tile border border-line bg-surface p-2">
          <Image
            source={{ uri }}
            className="h-20 w-20 rounded-input"
            accessibilityLabel={s.photoA11y}
            accessibilityIgnoresInvertColors
          />
          <AppText variant="bodyStrong" className="flex-1">
            {s.photoAttached}
          </AppText>
          <IconButton
            icon={<IconX color={colors.ink} size={22} />}
            onPress={() => onChange(null)}
            accessibilityLabel={s.removePhoto}
          />
        </View>
      ) : (
        <View className="flex-row gap-2">
          <View className="flex-1">
            <Button
              label={s.takePhoto}
              variant="secondary"
              size="md"
              icon={<IconCamera color={colors.ink} size={20} />}
              onPress={() => void take()}
              accessibilityHint={s.photoReminder}
              fullWidth
            />
          </View>
          <View className="flex-1">
            <Button
              label={s.choosePhoto}
              variant="secondary"
              size="md"
              icon={<IconPhoto color={colors.ink} size={20} />}
              onPress={() => void choose()}
              accessibilityHint={s.photoReminder}
              fullWidth
            />
          </View>
        </View>
      )}

      {cameraDenied ? (
        <AppText variant="label" tone="ink2" accessibilityLiveRegion="polite">
          {s.cameraDenied}
        </AppText>
      ) : null}
    </View>
  );
}
