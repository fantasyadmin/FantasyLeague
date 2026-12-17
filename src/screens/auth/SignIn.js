import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Field, Text, useToast } from '../../ui';
import { useSession } from '../../state/session';
import AuthLayout from './AuthLayout';

export default function SignIn({ navigation }) {
  const { signIn } = useSession();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const e = {};
    if (!email.trim()) e.email = 'הזן את כתובת המייל';
    if (!password) e.password = 'הזן את הסיסמה';
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      await signIn(email, password);   // the navigator switches to the app once the session is ready
    } catch (err) {
      setLoading(false);
      toast.error(err.message);
    }
  };

  return (
    <AuthLayout title="כניסת משתמש קיים" compact>
      <Field label="שם משתמש" placeholder="כתובת המייל שלך" icon="mail-outline" value={email} onChangeText={setEmail}
        error={errors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
      <Field label="סיסמה" placeholder="הסיסמה שלך" icon="lock-closed-outline" value={password} onChangeText={setPassword}
        error={errors.password} secure autoComplete="password" textContentType="password" onSubmitEditing={submit} returnKeyType="go" />
      <Button title="כניסה" onPress={submit} loading={loading} />
      <View style={{ gap: 4, alignItems: 'center' }}>
        <Button title="שכחתי סיסמה" variant="ghost" onPress={() => navigation.navigate('ResetPassword')} />
        <Button title="צור חשבון חדש" variant="ghost" onPress={() => navigation.navigate('SignUp')} />
      </View>
    </AuthLayout>
  );
}
