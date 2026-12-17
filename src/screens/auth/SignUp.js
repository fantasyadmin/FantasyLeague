import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Field, PasswordMeter, Text, useToast } from '../../ui';
import { api } from '../../api/endpoints';
import AuthLayout from './AuthLayout';
import { row } from '../../theme/rtl';

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export default function SignUp({ navigation }) {
  const toast = useToast();
  const [leagueId, setLeagueId] = useState('');
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verify, setVerify] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const e = {};
    if (leagueId && !/^\d+$/.test(leagueId.trim())) e.leagueId = 'מספר ליגה מורכב מספרות בלבד';
    if (!nickname.trim()) e.nickname = 'בחר שם משתמש';
    else if (nickname.trim().length > 25) e.nickname = 'עד 25 תווים';
    if (!emailOk(email)) e.email = 'הזן כתובת מייל תקינה';
    if (password.length < 7) e.password = 'הסיסמה חייבת להכיל לפחות 7 תווים';
    if (verify !== password) e.verify = 'הסיסמאות אינן תואמות';
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      await api.sendEmail(email);
      navigation.navigate('EmailVerification', {
        nickname: nickname.trim(), email: email.trim(), password,
        league_id: leagueId.trim() ? Number(leagueId.trim()) : 0,
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="רישום משתמש חדש" compact>
      <Field label="מצטרף לליגה קיימת?" placeholder="הזן מספר ליגה (או השאר ריק ליצירת ליגה חדשה)" icon="trophy-outline"
        value={leagueId} onChangeText={setLeagueId} error={errors.leagueId} keyboardType="number-pad" />
      <Field label="שם משתמש" placeholder="איך יקראו לך בליגה" icon="person-outline" value={nickname} onChangeText={setNickname} error={errors.nickname} maxLength={25} />
      <Field label='דוא"ל' placeholder="name@example.com" icon="mail-outline" value={email} onChangeText={setEmail} error={errors.email}
        keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <View style={{ gap: 8 }}>
        <Field label="סיסמה" placeholder="לפחות 7 תווים" icon="lock-closed-outline" value={password} onChangeText={setPassword} error={errors.password} secure autoComplete="new-password" />
        <PasswordMeter password={password} />
      </View>
      <Field label="אימות סיסמה" placeholder="הקלד שוב את הסיסמה" icon="lock-closed-outline" value={verify} onChangeText={setVerify} error={errors.verify} secure />
      <Button title="אשר כתובת מייל והיכנס" onPress={submit} loading={loading} />
      <Text variant="caption" tone="muted" center>
        ברישומי לאפליקציה אני מאשר כי קראתי והסכמתי{' '}
        <Text variant="caption" tone="link" onPress={() => navigation.navigate('Terms')} accessibilityRole="link" style={{ textDecorationLine: 'underline' }}>
          לתנאי השימוש ומדיניות הפרטיות
        </Text>{' '}
        באפליקציית Fantasy League צ'כונה
      </Text>
      <Button title="כבר יש לי חשבון" variant="ghost" onPress={() => navigation.navigate('SignIn')} />
    </AuthLayout>
  );
}
