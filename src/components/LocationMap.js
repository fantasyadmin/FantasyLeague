import React from 'react';
import MapView, { Marker } from 'react-native-maps';

export default function LocationMap({ lat, lng, style }) {
  return (
    <MapView
      style={[{ height: 260, borderRadius: 18 }, style]}
      initialRegion={{ latitude: lat, longitude: lng, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
      scrollEnabled={false} zoomEnabled={false} pitchEnabled={false} rotateEnabled={false}
    >
      <Marker coordinate={{ latitude: lat, longitude: lng }} />
    </MapView>
  );
}
