import React, { useState } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { Text } from './Text';
import { usePictureUrl } from '../lib/pictures';
import { useTheme } from '../theme/ThemeProvider';

const tints = ['#0F5C7E', '#4472C4', '#1F9D63', '#8B5CF6', '#C8422C', '#B7791F', '#0E7490'];

/** Player picture (Cloudinary) with an initials fallback so lists never show broken images. */
export function Avatar({ name = '', picture, size = 44, ring }) {
  const { colors } = useTheme();
  const url = usePictureUrl(picture, size);
  const [failed, setFailed] = useState(false);
  const initial = (name || '?').trim().charAt(0).toUpperCase();
  const tint = tints[(name.length + initial.charCodeAt(0)) % tints.length];
  return (
    <View
      style={{
        width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: tint,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: ring ? 2 : 0, borderColor: ring || 'transparent',
      }}
      accessibilityLabel={name ? `תמונה של ${name}` : 'תמונת שחקן'}
    >
      {url && !failed ? (
        <Image source={{ uri: url }} style={{ width: size, height: size }} contentFit="cover" onError={() => setFailed(true)} />
      ) : (
        <Text variant="subheading" tone="#FFFFFF" style={{ fontSize: size * 0.42, lineHeight: size * 0.6 }}>{initial}</Text>
      )}
    </View>
  );
}
