import React, { useState } from 'react';
import { View } from 'react-native';
import { useQueries } from '@tanstack/react-query';
import { Avatar, Card, EmptyState, Pressable, Radar, Screen, Sheet, Text, ListRow, Icon } from '../../ui';
import { useSession } from '../../state/session';
import { api } from '../../api/endpoints';
import { useTheme } from '../../theme/ThemeProvider';
import { row } from '../../theme/rtl';

const AXES = [
  { key: 'attackRate', label: 'התקפה' },
  { key: 'goalieRate', label: 'שוער' },
  { key: 'teamPlayerRate', label: 'משחק קבוצתי' },
];

export default function Compare() {
  const { members } = useSession();
  const { colors } = useTheme();
  const [picked, setPicked] = useState([null, null]);
  const [slot, setSlot] = useState(null);
  const colorsBy = [colors.link, colors.action];

  const results = useQueries({
    queries: picked.map((p) => ({ queryKey: ['diamond', p && p.user_id], enabled: !!p, queryFn: () => api.diamond(p.user_id), staleTime: 60000 })),
  });
  const data = results.map((r) => r.data);
  // Scale each axis to the strongest value of the two players so the shapes are comparable.
  const max = AXES.map((a) => Math.max(1e-6, ...data.map((d) => (d ? d[a.key] || 0 : 0))));
  const series = data.map((d, i) => d && ({
    name: picked[i].nickname, color: colorsBy[i],
    values: AXES.map((a, k) => (d[a.key] || 0) / max[k]),
  })).filter(Boolean);

  return (
    <Screen title="השוואת שחקנים">
      <View style={[row, { gap: 12 }]}>
        {[0, 1].map((i) => {
          const p = picked[i];
          return (
            <Pressable key={i} onPress={() => setSlot(i)} accessibilityLabel={p ? `שחקן ${i + 1}: ${p.nickname}` : `בחר שחקן ${i + 1}`} style={{ flex: 1 }}>
              <View style={{ alignItems: 'center', gap: 8, padding: 14, borderRadius: 18, borderWidth: 2, borderColor: colorsBy[i], backgroundColor: colors.surface, minHeight: 130, justifyContent: 'center' }}>
                {p ? <Avatar name={p.nickname} picture={p.picture} size={48} /> : <Icon name="person-add-outline" size={32} color={colorsBy[i]} />}
                <Text variant="label" tone="muted">שחקן {i + 1}</Text>
                <Text variant="bodyStrong" numberOfLines={1}>{p ? p.nickname : 'לא נבחר שחקן'}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {series.length === 0 ? (
        <EmptyState icon="git-compare-outline" title="בחר שחקנים להשוואה" message="הגרף יראה את החוזקות של כל שחקן: התקפה, שוער ומשחק קבוצתי." />
      ) : (
        <Card style={{ alignItems: 'center', gap: 12 }}>
          <Radar axes={AXES} series={series} size={300} />
          <View style={[row, { gap: 20, flexWrap: 'wrap', justifyContent: 'center' }]}>
            {picked.map((p, i) => p && (
              <View key={p.user_id} style={[row, { alignItems: 'center', gap: 6 }]}>
                <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: colorsBy[i] }} />
                <Text variant="label">{p.nickname}</Text>
              </View>
            ))}
          </View>
          <View style={{ alignSelf: 'stretch', gap: 6 }}>
            {AXES.map((a) => (
              <View key={a.key} style={[row, { justifyContent: 'space-between' }]}>
                <Text variant="label" tone="muted" style={{ flex: 1 }}>{a.label}</Text>
                {data.map((d, i) => d ? <Text key={i} variant="label" tone={colorsBy[i] === colors.link ? 'link' : 'action'} style={{ width: 64, textAlign: 'center' }}>{(d[a.key] || 0).toFixed(2)}</Text> : null)}
              </View>
            ))}
          </View>
        </Card>
      )}

      <Sheet visible={slot !== null} onClose={() => setSlot(null)} title={`בחר שחקן ${slot === null ? '' : slot + 1}`}>
        {members.map((m) => (
          <ListRow key={m.user_id} title={m.nickname} subtitle={`מחיר ${m.player_score}`} leading={<Avatar name={m.nickname} picture={m.picture} size={40} />}
            onPress={() => { const n = [...picked]; n[slot] = m; setPicked(n); setSlot(null); }} />
        ))}
      </Sheet>
    </Screen>
  );
}
