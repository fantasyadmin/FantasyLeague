import React, { useEffect, useState } from 'react';
import { Button, Field, Text, useToast } from '../../ui';
import { api } from '../../api/endpoints';
import { setToken } from '../../api/client';
import { useSession } from '../../state/session';
import AuthLayout from './AuthLayout';

const RESEND_SECONDS = 30;

export default function EmailVerification({ route, navigation }) {
  const { nickname, email, password, league_id } = route.params;
  const { applyAuth } = useSession();
  const toast = useToast();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const resend = async () => {
    try {
      await api.sendEmail(email);
      setWait(RESEND_SECONDS);
      toast.success('שלחנו קוד חדש למייל');
    } catch (err) { toast.error(err.message); }
  };

  const submit = async () => {
    if (!/^\d{4,8}$/.test(code.trim())) { setError('הזן את הקוד שקיבלת במייל (ספרות בלבד)'); return; }
    setError('');
    setLoading(true);
    try {
      const r = await api.register({ nickname, email, password, league_id, confirmation_code: Number(code.trim()) });
      if (league_id === 0) {
        // A new league was opened for the user: let them name it, then enter the app.
        setToken(r.token);
        navigation.navigate('CreateLeague', { league_id: r.league_id });
      } else {
        await applyAuth(await (async () => { setToken(r.token); return api.me(null); })());
      }
    } catch (err) {
      setLoading(false);
      if (err.status === 404 || err.status === 400) setError(err.message); else toast.error(err.message);
    }
  };

  return (
    <AuthLayout title="אימות כתובת מייל" compact>
      <Text tone="muted">שלחנו קוד אימות אל {email}. הזן אותו כאן כדי להמשיך.</Text>
      <Field label="קוד אימות" placeholder="______" icon="keypad-outline" value={code} onChangeText={setCode} error={error}
        keyboardType="number-pad" maxLength={8} autoComplete="one-time-code" textContentType="oneTimeCode" onSubmitEditing={submit}
        inputStyle={{ letterSpacing: 6, fontSize: 22 }} />
      <Button title="כניסה" onPress={submit} loading={loading} />
      <Button title={wait > 0 ? `שלח קוד אימות בשנית (${wait})` : 'שלח קוד אימות בשנית'} variant="ghost" disabled={wait > 0} onPress={resend} />
    </AuthLayout>
  );
}
