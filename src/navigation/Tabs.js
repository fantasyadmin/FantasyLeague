import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../ui';
import { useTheme } from '../theme/ThemeProvider';
import { fonts } from '../theme/tokens';
import { isRTL } from '../theme/rtl';
import Home from '../screens/home/Home';
import LeagueTable from '../screens/league/LeagueTable';
import ManageTeam from '../screens/team/ManageTeam';
import NewGame from '../screens/match/NewGame';

const Tab = createBottomTabNavigator();

const screens = [
  { name: 'Home', title: 'תפריט ראשי', icon: 'home', component: Home },
  { name: 'Table', title: 'טבלת הליגה', icon: 'trophy', component: LeagueTable },
  { name: 'Team', title: 'ניהול קבוצה', icon: 'people', component: ManageTeam },
  { name: 'NewGame', title: 'משחק חדש', icon: 'add-circle', component: NewGame },
];

/** Same four tabs as before. In an LTR layout the order is reversed so the first tab sits on the right (Hebrew reading order). */
export function Tabs() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const ordered = isRTL ? screens : [...screens].reverse();
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.mode === 'dark' ? colors.primary : colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
        tabBarStyle: {
          backgroundColor: colors.surface, borderTopColor: colors.border,
          // icon 24 + label line 16 + the item's own padding need ~58px, or the label's lower half is cut off
          height: 74 + insets.bottom, paddingBottom: insets.bottom + 8, paddingTop: 6,
        },
      }}
    >
      {ordered.map((s) => (
        <Tab.Screen
          key={s.name}
          name={s.name}
          component={s.component}
          options={{
            title: s.title,
            tabBarAccessibilityLabel: s.title,
            tabBarIcon: ({ focused, color }) => <Icon name={focused ? s.icon : `${s.icon}-outline`} size={24} color={color} />,
          }}
        />
      ))}
    </Tab.Navigator>
  );
}
