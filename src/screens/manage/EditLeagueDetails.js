import React, { useState } from 'react';
import { Button, Field, Screen, useToast } from '../../ui';
import { useSession } from '../../state/session';
import { api } from '../../api/endpoints';

export default function EditLeagueDetails({ navigation }) {
  const { league, refresh } = useSession();
  const toast = useToast();
  const [chat, setChat] = useState(league.invite || '');
  const [rules, setRules] = useState(league.rules || '');
  const [loading, setLoading] = useState(false);

  const save = async () => {
    if (chat && !/^https?:\/\//i.test(chat.trim())) { toast.error('הקישור צריך להתחיל ב-https://'); return; }
    setLoading(true);
    try {
      await api.editLeague({ league_id: league.id, invite_url: chat.trim(), league_rules: rules });
      await refresh();
      toast.success('הנתונים נשמרו');
      navigation.goBack();
    } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  };

  return (
    <Screen title="צ'אט הליגה" keyboard>
      <Field label="צ'אט הליגה" placeholder="https://chat.whatsapp.com/..." icon="logo-whatsapp" value={chat} onChangeText={setChat} keyboardType="url" autoCapitalize="none" hint="כל חברי הליגה יוכלו להצטרף לקבוצה ממסך הבית" />
      <Field label="חוקי הליגה" placeholder="הזן את חוקי הליגה" multiline value={rules} onChangeText={setRules} />
      <Button title="שמור נתונים" onPress={save} loading={loading} />
      <Button title="חזור ללא שמירה" variant="ghost" onPress={() => navigation.goBack()} />
    </Screen>
  );
}
