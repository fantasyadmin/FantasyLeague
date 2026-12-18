import { Linking, Platform } from 'react-native';

export const wazeUrl = (lat, lng) => `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;
export const googleMapsUrl = (lat, lng) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
export const appleMapsUrl = (lat, lng) => `https://maps.apple.com/?daddr=${lat},${lng}`;

export const openUrl = (url) => Linking.openURL(url).catch(() => {});
export const mapApps = (lat, lng) => [
  { key: 'waze', label: 'Waze', icon: 'navigate-outline', url: wazeUrl(lat, lng) },
  { key: 'google', label: 'Google Maps', icon: 'map-outline', url: googleMapsUrl(lat, lng) },
  ...(Platform.OS === 'ios' ? [{ key: 'apple', label: 'Apple Maps', icon: 'compass-outline', url: appleMapsUrl(lat, lng) }] : []),
];
