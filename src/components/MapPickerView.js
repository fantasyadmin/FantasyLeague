import React, { useState } from 'react';
import { View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Button, Text } from '../ui';

const DEFAULT = { latitude: 32.0853, longitude: 34.7818 };

/** Native map: tap anywhere to drop the pin. */
export default function MapPickerView({ initial, onConfirm }) {
  const start = initial ? { latitude: initial.lat, longitude: initial.lng } : DEFAULT;
  const [point, setPoint] = useState(initial ? start : null);
  return (
    <View style={{ flex: 1 }}>
      <MapView
        style={{ flex: 1 }}
        initialRegion={{ ...start, latitudeDelta: 0.03, longitudeDelta: 0.03 }}
        showsUserLocation
        onPress={(e) => setPoint(e.nativeEvent.coordinate)}
      >
        {point ? <Marker coordinate={point} /> : null}
      </MapView>
      <View style={{ padding: 16, gap: 8 }}>
        <Text tone="muted" center>{point ? 'האם לקבוע משחק במיקום הנבחר?' : 'בחר מיקום במפה'}</Text>
        <Button title="אשר מיקום" disabled={!point} onPress={() => onConfirm({ lat: point.latitude, lng: point.longitude })} />
      </View>
    </View>
  );
}
