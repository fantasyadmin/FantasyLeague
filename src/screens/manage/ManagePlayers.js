import React from 'react';
import { View } from 'react-native';
import { Avatar, Badge, ListRow, Screen, Icon, Text, useConfirm, useToast } from '../../ui';
import { useSession } from '../../state/session';
import { useInvalidateGame } from '../../hooks/data';
import { api } from '../../api/endpoints';

export default function ManagePlayers() {
  const { league, members, user } = useSession();
  const confirm = useConfirm();
  const toast = useToast();
  const invalidate = useInvalidateGame();

  const remove = async (m) => {
    const ok = await confirm({
      title: 'הסרת שחקן מהליגה',
      message: `האם אתה בטוח שברצונך למחוק את ${m.nickname} מהליגה?\nכל נתוני השחקן בליגה יימחקו ולא ניתן יהיה לשחזר אותם.`,
      confirmText: 'הסר מהליגה', danger: true,
    });
    if (!ok) return;
    try { await api.removePlayer(league.id, m.user_id); await invalidate(); toast.success(`${m.nickname} הוסר מהליגה`); } catch (e) { toast.error(e.message); }
  };

  return (
    <Screen title="ניהול שחקני הליגה">
      <Text tone="muted">הסרת שחקן מהליגה</Text>
      <View style={{ gap: 10 }}>
        {members.filter((m) => m.user_id !== user.id).map((m) => (
          <ListRow key={m.user_id} title={m.nickname} subtitle={m.league_manager ? 'מנהל ליגה' : 'שחקן'}
            leading={<Avatar name={m.nickname} picture={m.picture} size={44} />}
            trailing={<Icon name="trash-outline" size={22} tone="danger" />} onPress={() => remove(m)} accessibilityLabel={`הסר את ${m.nickname} מהליגה`} />
        ))}
      </View>
    </Screen>
  );
}
