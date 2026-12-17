import React from 'react';
import { Screen } from '../../ui';
import LocationMap from '../../components/LocationMap';

export default function GameLocation({ route }) {
  const { lat, lng } = route.params;
  return <Screen title="מיקום המשחק"><LocationMap lat={lat} lng={lng} style={{ height: 420 }} /></Screen>;
}
