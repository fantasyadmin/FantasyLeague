import React from 'react';
import Svg, { Circle, Line, Rect } from 'react-native-svg';

/** Faint pitch markings used as a texture behind headers and the matchday card (the one recurring motif). */
export function Pitch({ width = 360, height = 200, color = '#FFFFFF', opacity = 0.09, style }) {
  const sw = 2;
  return (
    <Svg width={width} height={height} viewBox="0 0 360 200" style={style} pointerEvents="none">
      <Rect x="8" y="8" width="344" height="184" rx="6" stroke={color} strokeOpacity={opacity} strokeWidth={sw} fill="none" />
      <Line x1="180" y1="8" x2="180" y2="192" stroke={color} strokeOpacity={opacity} strokeWidth={sw} />
      <Circle cx="180" cy="100" r="34" stroke={color} strokeOpacity={opacity} strokeWidth={sw} fill="none" />
      <Rect x="8" y="58" width="52" height="84" stroke={color} strokeOpacity={opacity} strokeWidth={sw} fill="none" />
      <Rect x="300" y="58" width="52" height="84" stroke={color} strokeOpacity={opacity} strokeWidth={sw} fill="none" />
    </Svg>
  );
}
