import React from 'react';
import Svg, { Circle, G, Line, Polygon, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../theme/ThemeProvider';

/**
 * Radar chart drawn with react-native-svg (replaces victory-native).
 * axes: [{ label }], series: [{ name, color, values: [0..1] }]
 */
export function Radar({ axes, series, size = 300 }) {
  const { colors } = useTheme();
  const c = size / 2;
  const r = size / 2 - 52;
  const n = axes.length;
  const pt = (i, v) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [c + Math.cos(a) * r * v, c + Math.sin(a) * r * v];
  };
  const ring = (v) => axes.map((_, i) => pt(i, v).join(',')).join(' ');
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {[0.25, 0.5, 0.75, 1].map((v) => <Polygon key={v} points={ring(v)} fill="none" stroke={colors.border} strokeWidth={1} />)}
      {axes.map((_, i) => { const [x, y] = pt(i, 1); return <Line key={i} x1={c} y1={c} x2={x} y2={y} stroke={colors.border} strokeWidth={1} />; })}
      {series.map((s) => (
        <G key={s.name}>
          <Polygon points={s.values.map((v, i) => pt(i, Math.max(0.04, v)).join(',')).join(' ')} fill={s.color} fillOpacity={0.25} stroke={s.color} strokeWidth={2.5} />
          {s.values.map((v, i) => { const [x, y] = pt(i, Math.max(0.04, v)); return <Circle key={i} cx={x} cy={y} r={4} fill={s.color} />; })}
        </G>
      ))}
      {axes.map((a, i) => {
        const [x, y] = pt(i, 1.28);
        return <SvgText key={a.label} x={x} y={y + 5} fontSize={14} fontFamily="Heebo_500Medium" fill={colors.text} textAnchor="middle">{a.label}</SvgText>;
      })}
    </Svg>
  );
}
