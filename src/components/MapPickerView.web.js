import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Field, Text } from '../ui';

/** Browser fallback (development): enter the coordinates by hand. */
export default function MapPickerView({ initial, onConfirm }) {
  const [lat, setLat] = useState(String(initial ? initial.lat : 32.0853));
  const [lng, setLng] = useState(String(initial ? initial.lng : 34.7818));
  const ok = !Number.isNaN(Number(lat)) && !Number.isNaN(Number(lng)) && lat !== '' && lng !== '';
  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <Text tone="muted">בחירה במפה זמינה באפליקציה. בדפדפן אפשר להזין קואורדינטות.</Text>
      <Field label="קו רוחב" value={lat} onChangeText={setLat} keyboardType="numeric" />
      <Field label="קו אורך" value={lng} onChangeText={setLng} keyboardType="numeric" />
      <Button title="אשר מיקום" disabled={!ok} onPress={() => onConfirm({ lat: Number(lat), lng: Number(lng) })} />
    </View>
  );
}
