import React from 'react';
import { Screen } from '../../ui';
import MapPickerView from '../../components/MapPickerView';
import { setPickedLocation, } from '../../lib/pickedLocation';

export default function MapPicker({ navigation, route }) {
  return (
    <Screen title="מיקום" scroll={false} contentStyle={{ padding: 0, maxWidth: undefined }}>
      <MapPickerView
        initial={route.params && route.params.initial}
        onConfirm={(loc) => { setPickedLocation(loc); navigation.goBack(); }}
      />
    </Screen>
  );
}
