import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Welcome from '../screens/auth/Welcome';
import SignIn from '../screens/auth/SignIn';
import SignUp from '../screens/auth/SignUp';
import EmailVerification from '../screens/auth/EmailVerification';
import ResetPassword from '../screens/auth/ResetPassword';
import CreateLeague from '../screens/auth/CreateLeague';
import Terms from '../screens/auth/Terms';

const Stack = createNativeStackNavigator();

export function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Welcome">
      <Stack.Screen name="Welcome" component={Welcome} />
      <Stack.Screen name="SignIn" component={SignIn} />
      <Stack.Screen name="SignUp" component={SignUp} />
      <Stack.Screen name="EmailVerification" component={EmailVerification} />
      <Stack.Screen name="ResetPassword" component={ResetPassword} />
      <Stack.Screen name="CreateLeague" component={CreateLeague} options={{ gestureEnabled: false }} />
      <Stack.Screen name="Terms" component={Terms} options={{ presentation: 'modal' }} />
    </Stack.Navigator>
  );
}
