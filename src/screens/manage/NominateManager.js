import React from 'react';
import { View } from 'react-native';
import { Avatar, ListRow, Screen, Icon, Text, useConfirm, useToast } from '../../ui';
import { useSession } from '../../state/session';
import { useInvalidateGame } from '../../hooks/data';
import { api } from '../../api/endpoints';

export default function NominateManager({ navigation }) {
  const { league, members, user } = useSession();
  const confirm = useConfirm();
  const toast = useToast();
  const invalidate = useInvalidateGame();

  const nominate = async (m) => {
    const ok = await confirm({ title: `למנות את ${m.nickname} למנהל ליגה?`, message: 'עם כוח גדול - באה אחריות גדולה!\nמנהל ליגה יכול לאשר תוצאות, לקבוע משחקים ולהסיר שחקנים.', confirmText: 'מנה למנהל' });
    if (!ok) return;
    try { await api.nominateManager(league.id, m.user_id); await invalidate(); toast.success(`${m.nickname} מונה למנהל ליגה`); navigation.goBack(); } catch (e) { toast.error(e.message); }
  };

  return (
    <Screen title="הפוך שחקן למנהל ליגה">
      <Text tone="muted">בחר שחקן למינוי לדרגת מנהל ליגה</Text>
      <View style={{ gap: 10 }}>
        {members.filter((m) => m.user_id !== user.id && !m.league_manager).map((m) => (
          <ListRow key={m.user_id} title={m.nickname} leading={<Avatar name={m.nickname} picture={m.picture} size={44} />} trailing={<Icon name="ribbon-outline" size={22} tone="primary" />} onPress={() => nominate(m)} />
        ))}
      </View>
    </Screen>
  );
}
