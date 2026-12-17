import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Line, Rect, Stop } from 'react-native-svg';
import { Avatar, Icon, Pressable, Text } from '../ui';
import { brand } from '../theme/tokens';

// A 4-player squad on a mowed pitch: striker, two midfielders, defender (a diamond).
const SPOTS = [
  { x: 0.5, y: 0.17 },
  { x: 0.2, y: 0.47 },
  { x: 0.8, y: 0.47 },
  { x: 0.5, y: 0.77 },
];
const RATIO = 1.12; // height / width

function Grass({ w, h }) {
  const stripes = 8;
  const sh = h / stripes;
  const line = { stroke: '#FFFFFF', strokeOpacity: 0.55, strokeWidth: 2, fill: 'none' };
  return (
    <Svg width={w} height={h} style={{ position: 'absolute' }}>
      <Defs>
        <LinearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#23A86B" />
          <Stop offset="1" stopColor="#167A4C" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width={w} height={h} fill="url(#g)" />
      {Array.from({ length: stripes }, (_, i) => i % 2 ? <Rect key={i} x="0" y={i * sh} width={w} height={sh} fill="#000" fillOpacity={0.06} /> : null)}
      <Rect x="10" y="10" width={w - 20} height={h - 20} rx="6" {...line} />
      <Line x1="10" y1={h / 2} x2={w - 10} y2={h / 2} {...line} />
      <Circle cx={w / 2} cy={h / 2} r={w * 0.13} {...line} />
      <Circle cx={w / 2} cy={h / 2} r="3" fill="#fff" fillOpacity={0.6} />
      <Rect x={w * 0.25} y="10" width={w * 0.5} height={h * 0.14} {...line} />
      <Rect x={w * 0.25} y={h - 10 - h * 0.14} width={w * 0.5} height={h * 0.14} {...line} />
    </Svg>
  );
}

function Slot({ player, size, onPress, onEmpty, index }) {
  if (!player) {
    return (
      <Pressable onPress={onEmpty} accessibilityLabel="מקום פנוי, קנה שחקן" style={{ alignItems: 'center', gap: 6 }}>
        <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.85)', backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="add" size={size * 0.45} color="#FFFFFF" />
        </View>
        <View style={{ backgroundColor: 'rgba(6,24,42,0.55)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 2 }}>
          <Text variant="caption" tone="#FFFFFF">קנה שחקן</Text>
        </View>
      </Pressable>
    );
  }
  return (
    <Animated.View entering={ZoomIn.delay(80 * index).springify().damping(14)}>
      <Pressable onPress={() => onPress(player)} accessibilityLabel={`${player.nickname}, מחיר ${player.player_score}`} style={{ alignItems: 'center' }}>
        <View>
          <Avatar name={player.nickname} picture={player.picture} size={size} ring="#FFFFFF" />
          <View style={{ position: 'absolute', bottom: -4, left: -6, minWidth: 30, height: 24, borderRadius: 12, paddingHorizontal: 6, backgroundColor: brand.gold, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFFFFF' }}>
            <Text variant="caption" tone={brand.navyDeep} style={{ fontFamily: 'SecularOne_400Regular', fontSize: 13, lineHeight: 16 }}>{player.player_score}</Text>
          </View>
        </View>
        <View style={{ marginTop: 8, maxWidth: size * 1.9, backgroundColor: 'rgba(6,24,42,0.78)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 }}>
          <Text variant="label" tone="#FFFFFF" numberOfLines={1} style={{ fontSize: 13 }}>{player.nickname}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

/** The fantasy squad drawn as a line-up on a pitch. Tap a player for details, tap an empty spot to buy. */
export default function SquadPitch({ players, onPlayer, onEmpty }) {
  const [w, setW] = useState(0);
  const h = w * RATIO;
  const size = Math.max(52, Math.min(72, w * 0.18));
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ width: '100%', height: h || 360, borderRadius: 24, overflow: 'hidden' }} accessibilityLabel="ההרכב שלך על המגרש">
      {w ? <Grass w={w} h={h} /> : null}
      {w ? SPOTS.map((s, i) => (
        <View key={i} style={{ position: 'absolute', left: s.x * w - size, top: s.y * h - size / 2, width: size * 2, alignItems: 'center' }}>
          <Slot player={players[i]} size={size} index={i} onPress={onPlayer} onEmpty={onEmpty} />
        </View>
      )) : null}
    </View>
  );
}
