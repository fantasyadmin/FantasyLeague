import React, { useState } from 'react';
import { Button, Field, Text, useToast } from '../../ui';
import { api } from '../../api/endpoints';
import AuthLayout from './AuthLayout';

export default function ResetPassword({ navigation }) {
  const toast = useToast();
  const [mail, setMail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.trim())) { setError('הזן כתובת מייל תקינה'); return; }
    setError('');
    setLoading(true);
    try {
      await api.forgotPassword(mail);
      toast.success('סיסמתך החדשה נשלחה למייל שהזנת');
      navigation.navigate('SignIn');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="איפוס סיסמה" compact>
      <Text tone="muted">נשלח סיסמה חדשה לכתובת המייל שאיתה נרשמת.</Text>
      <Field label="מייל משתמש" placeholder="name@example.com" icon="mail-outline" value={mail} onChangeText={setMail} error={error}
        keyboardType="email-address" autoCapitalize="none" autoComplete="email" onSubmitEditing={submit} />
      <Button title="אישור" onPress={submit} loading={loading} />
      <Button title="רישום שחקן חדש" variant="ghost" onPress={() => navigation.navigate('SignUp')} />
    </AuthLayout>
  );
}
