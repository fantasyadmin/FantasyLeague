import React from 'react';
import { Image } from 'expo-image';

const sources = {
  full: require('../../assets/brand/logo-transparent.png'), // shield + ribbon, transparent background
};

/** The club shield. Aspect ratio of the original asset (374 x 548) is kept. */
export function Logo({ size = 120, style }) {
  return (
    <Image
      source={sources.full}
      contentFit="contain"
      accessibilityLabel="Fantasy League צ'כונה"
      style={[{ width: size * (374 / 548), height: size }, style]}
    />
  );
}
