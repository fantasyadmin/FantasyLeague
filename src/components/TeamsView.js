import React from 'react';
import { View } from 'react-native';
import { Avatar, Card, Icon, Text } from '../ui';
import { teamLook, teamTotals } from '../lib/teams';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

/** Read-only view of a published split: one card per team, the viewer's own team highlighted. */
export default function TeamsView({ roster, match, meId }) {
  const { colors } = useTheme();
  const split = roster && roster.split;
  if (!split || !split.published) return null;
  const byId = {};
  roster.members.forEach((m) => { byId[m.user_id] = m; });
  return (
    <View style={{ gap: 12 }}>
      <Text variant="heading">הכוחות למשחק</Text>
      {split.teams.map((t) => {
        const look = teamLook(t.team_no, match);
        const mine = t.user_ids.includes(meId);
        return (
          <Card key={t.team_no} style={{ gap: 10, borderWidth: mine ? 2 : 0, borderColor: look.hex }}>
            <View style={[row, { alignItems: 'center', gap: 10 }]}>
              <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: look.hex, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.border }}>
                <Icon name="shirt" size={18} color={look.dark ? '#111827' : '#FFFFFF'} />
              </View>
              <Text variant="bodyStrong" style={{ flex: 1 }}>קבוצה {t.team_no} · {look.name}</Text>
              {mine ? <Text variant="caption" tone="success">הקבוצה שלך</Text> : null}
            </View>
            <View style={{ gap: 8 }}>
              {t.user_ids.map((id) => (
                <View key={id} style={[row, { alignItems: 'center', gap: 10 }]}>
                  <Avatar name={byId[id] ? byId[id].nickname : ''} picture={byId[id] && byId[id].picture} size={34} />
                  <Text style={{ flex: 1 }} variant={id === meId ? 'bodyStrong' : 'body'}>{byId[id] ? byId[id].nickname : ''}</Text>
                </View>
              ))}
            </View>
          </Card>
        );
      })}
    </View>
  );
}
