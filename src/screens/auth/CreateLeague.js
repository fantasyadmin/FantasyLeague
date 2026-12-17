import React, { useState } from 'react';
import { Button, Field, Text, useToast } from '../../ui';
import { api } from '../../api/endpoints';
import { useSession } from '../../state/session';
import AuthLayout from './AuthLayout';

export default function CreateLeague({ route }) {
  const { league_id } = route.params;
  const { applyAuth } = useSession();
  const toast = useToast();
  const [name, setName] = useState('');
  const [chat, setChat] = useState('');
  const [rules, setRules] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!name.trim()) { setError('תן שם לליגה'); return; }
    setError('');
    setLoading(true);
    try {
      await api.editLeague({ league_id, league_name: name.trim(), league_rules: rules, invite_url: chat.trim() });
      await applyAuth(await api.me(null));   // enters the app (invite friends from the home screen)
      toast.success('הליגה נוצרה! אפשר להזמין את החבר׳ה ממסך הבית');
    } catch (err) {
      setLoading(false);
      toast.error(err.message);
    }
  };

  return (
    <AuthLayout title="יצירת ליגה" back={false} compact>
      <Field label="שם הליגה" placeholder="שם הליגה" icon="trophy-outline" value={name} onChangeText={setName} error={error} />
      <Field label="צ'אט הליגה" placeholder="הזן את הקישור לקבוצת הוואטסאפ" icon="logo-whatsapp" value={chat} onChangeText={setChat}
        keyboardType="url" autoCapitalize="none" hint="אפשר להוסיף או לשנות מאוחר יותר בהגדרות הליגה" />
      <Field label="חוקי הליגה" placeholder="הזן את חוקי הליגה" multiline value={rules} onChangeText={setRules} />
      <Button title="צור ליגה" onPress={submit} loading={loading} />
    </AuthLayout>
  );
}
