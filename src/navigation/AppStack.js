import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Tabs } from './Tabs';
import Profile from '../screens/profile/Profile';
import ExistingMatch from '../screens/match/ExistingMatch';
import PlaceResults from '../screens/match/PlaceResults';
import StopWatch from '../screens/match/StopWatch';
import GameLocation from '../screens/match/GameLocation';
import MapPicker from '../screens/match/MapPicker';
import ContactsInvite from '../screens/manage/ContactsInvite';
import ApproveResults from '../screens/manage/ApproveResults';
import EditLeague from '../screens/manage/EditLeague';
import EditLeagueDetails from '../screens/manage/EditLeagueDetails';
import NominateManager from '../screens/manage/NominateManager';
import ManagePlayers from '../screens/manage/ManagePlayers';
import BuyPlayers from '../screens/team/BuyPlayers';
import SellPlayers from '../screens/team/SellPlayers';
import Compare from '../screens/team/Compare';
import TeamSplit from '../screens/match/TeamSplit';
import LiveAlerts from '../components/LiveAlerts';
import GameHost from '../components/GameHost';
import Onboarding from '../screens/onboarding/Onboarding';
import GameSetup from '../screens/match/GameSetup';
import LiveGame from '../screens/match/LiveGame';
import { useSession } from '../state/session';

const Stack = createNativeStackNavigator();

export function AppStack() {
  const { me } = useSession();
  return (
    <>
    <LiveAlerts />
    <Stack.Navigator initialRouteName={me && me.onboarded === false ? 'Onboarding' : 'Tabs'} screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={Tabs} />
      <Stack.Screen name="Onboarding" component={Onboarding} options={{ gestureEnabled: false }} />
      <Stack.Screen name="GameSetup" component={GameSetup} />
      <Stack.Screen name="LiveGame" component={LiveGame} />
      <Stack.Screen name="Profile" component={Profile} />
      <Stack.Screen name="ExistingMatch" component={ExistingMatch} />
      <Stack.Screen name="PlaceResults" component={PlaceResults} />
      <Stack.Screen name="StopWatch" component={StopWatch} />
      <Stack.Screen name="TeamSplit" component={TeamSplit} />
      <Stack.Screen name="GameLocation" component={GameLocation} />
      <Stack.Screen name="MapPicker" component={MapPicker} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Contacts" component={ContactsInvite} />
      <Stack.Screen name="ApproveResults" component={ApproveResults} />
      <Stack.Screen name="EditLeague" component={EditLeague} />
      <Stack.Screen name="EditLeagueDetails" component={EditLeagueDetails} />
      <Stack.Screen name="NominateManager" component={NominateManager} />
      <Stack.Screen name="ManagePlayers" component={ManagePlayers} />
      <Stack.Screen name="BuyPlayers" component={BuyPlayers} />
      <Stack.Screen name="SellPlayers" component={SellPlayers} />
      <Stack.Screen name="Compare" component={Compare} />
    </Stack.Navigator>
    <GameHost />
    </>
  );
}
